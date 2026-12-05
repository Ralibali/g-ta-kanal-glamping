-- Public callers confirm possession of their booking's contact channel at the Edge.
-- Only the backend can look up a booking or complete an arrival.
REVOKE ALL ON FUNCTION public.lookup_booking_for_checkin_by_name(text),
  public.lookup_booking_for_checkin(text), public.list_tents_for_booking(text),
  public.is_valid_checkin_booking(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_booking_for_checkin_by_name(text),
  public.lookup_booking_for_checkin(text), public.list_tents_for_booking(text),
  public.is_valid_checkin_booking(text, text) TO service_role;
DROP POLICY IF EXISTS "Anyone can log a valid check-in" ON public.check_ins;
REVOKE INSERT ON public.check_ins FROM PUBLIC, anon, authenticated;

CREATE TABLE public.guest_checkin_deliveries (
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('verification','welcome_sms','arrival_owner','stay_sync')),
  arrival date NOT NULL,
  period bigint NOT NULL,
  PRIMARY KEY (booking_id, kind, arrival, period)
);
ALTER TABLE public.guest_checkin_deliveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guest_checkin_deliveries FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.guest_checkin_deliveries TO service_role;

-- Central source of effective, currently assigned stays; a removed stay confers no access.
CREATE FUNCTION public.current_guest_tents(p_booking uuid)
RETURNS TABLE(tent_id text, arrival date, departure date, late boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT DISTINCT ts.tent_id, ts.checkin_date, ts.checkout_date, ts.late_checkout_csv
  FROM public.bookings b JOIN public.tent_stays ts ON ts.booking_number = b.booking_number
  WHERE b.id = p_booking
    AND coalesce(b.raw #>> '{stayboost,status}', 'confirmed') = 'confirmed'
    AND (now() AT TIME ZONE 'Europe/Stockholm')::date >= ts.checkin_date
    AND (now() AT TIME ZONE 'Europe/Stockholm')::date <= ts.checkout_date
$$;
REVOKE ALL ON FUNCTION public.current_guest_tents(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_guest_tents(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.get_stay_access(p_token uuid)
RETURNS TABLE(tent_id text, lock_code text, wifi_name text, wifi_password text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH stay AS (SELECT id FROM public.bookings WHERE public_token = p_token),
  extras AS (
    SELECT a.slug FROM stay JOIN public.addon_orders o ON o.booking_id = stay.id
      JOIN public.addons a ON a.id = o.addon_id WHERE o.status IN ('paid','confirmed')
  )
  SELECT DISTINCT d.tent_id, d.lock_code, d.wifi_name, d.wifi_password
    FROM stay CROSS JOIN LATERAL public.current_guest_tents(stay.id) t
    JOIN public.tent_access_details d ON d.tent_id = t.tent_id
    WHERE (now() AT TIME ZONE 'Europe/Stockholm') >= t.arrival +
      CASE WHEN EXISTS (SELECT FROM extras WHERE slug='early_checkin') THEN time '12:00' ELSE time '15:00' END
    AND (now() AT TIME ZONE 'Europe/Stockholm') < t.departure +
      CASE WHEN t.late OR EXISTS (SELECT FROM extras WHERE slug='late_checkout') THEN time '12:00' ELSE time '11:00' END
$$;
REVOKE ALL ON FUNCTION public.get_stay_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_stay_access(uuid) TO anon, authenticated;

CREATE FUNCTION public.rotate_changed_guest_link() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF ROW(new.email,new.phone,new.checkin_date,new.checkout_date,new.tent_id) IS DISTINCT FROM
     ROW(old.email,old.phone,old.checkin_date,old.checkout_date,old.tent_id)
     OR (new.raw #>> '{stayboost,status}' = 'cancelled' AND old.raw #>> '{stayboost,status}' IS DISTINCT FROM 'cancelled')
  THEN new.public_token := gen_random_uuid(); END IF;
  RETURN new;
END;
$$;
CREATE TRIGGER bookings_revoke_changed_guest_link BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.rotate_changed_guest_link();

CREATE FUNCTION public.complete_verified_checkin(p_booking uuid, p_binding uuid, p_lang text)
RETURNS TABLE(tent_id text) LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE b public.bookings;
BEGIN
  SELECT * INTO b FROM public.bookings WHERE id=p_booking AND public_token=p_binding FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO public.check_ins (booking_number,tent_id,lang)
    SELECT b.booking_number,t.tent_id,p_lang FROM public.current_guest_tents(b.id) t
    WHERE NOT EXISTS (SELECT FROM public.check_ins c WHERE c.booking_number=b.booking_number
      AND c.tent_id=t.tent_id AND (c.checked_in_at AT TIME ZONE 'Europe/Stockholm')::date BETWEEN t.arrival AND t.departure);
  RETURN QUERY SELECT DISTINCT t.tent_id FROM public.current_guest_tents(b.id) t;
END;
$$;
REVOKE ALL ON FUNCTION public.complete_verified_checkin(uuid,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_verified_checkin(uuid,uuid,text) TO service_role;
