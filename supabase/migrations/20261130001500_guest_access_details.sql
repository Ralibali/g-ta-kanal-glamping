-- Codes are set after rotation. Never seed real access details in source control.
CREATE TABLE public.tent_access_details (
  tent_id text PRIMARY KEY CHECK (tent_id IN ('sjobris', 'naturkarnan', 'lugnetsyta')),
  lock_code text NOT NULL CHECK (length(trim(lock_code)) BETWEEN 1 AND 40),
  wifi_name text,
  wifi_password text
);
ALTER TABLE public.tent_access_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tent_access_details FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.tent_access_details TO authenticated;
CREATE POLICY staff_read ON public.tent_access_details FOR SELECT TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin') OR public.has_role((SELECT auth.uid()), 'cleaner'));
CREATE POLICY admin_insert ON public.tent_access_details FOR INSERT TO authenticated
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));
CREATE POLICY admin_update ON public.tent_access_details FOR UPDATE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'));

-- Only possession of the private guest link can authorize reading a guest's
-- assigned tent, during the paid stay. The client's clock and URL tent IDs are ignored.
CREATE FUNCTION public.get_stay_access(p_token uuid)
RETURNS TABLE (tent_id text, lock_code text, wifi_name text, wifi_password text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  WITH stay AS (
    SELECT b.id, b.booking_number, b.tent_id, b.checkin_date, b.checkout_date,
      now() AT TIME ZONE 'Europe/Stockholm' AS local_time
    FROM public.bookings b
    WHERE b.public_token = p_token
      AND (now() AT TIME ZONE 'Europe/Stockholm')::date BETWEEN b.checkin_date AND b.checkout_date
  ), assigned AS (
    SELECT s.*, ts.tent_id AS assigned_tent, ts.checkin_date AS arrival, ts.checkout_date AS departure,
           ts.late_checkout_csv AS late
    FROM stay s JOIN public.tent_stays ts ON ts.booking_number = s.booking_number
    UNION ALL
    SELECT s.*, s.tent_id, s.checkin_date, s.checkout_date, false
    FROM stay s WHERE NOT EXISTS (
      SELECT 1 FROM public.tent_stays ts WHERE ts.booking_number = s.booking_number
    )
  ), confirmed_extras AS (
    SELECT a.slug FROM stay s JOIN public.addon_orders o ON o.booking_id = s.id
    JOIN public.addons a ON a.id = o.addon_id WHERE o.status IN ('paid', 'confirmed')
  )
  SELECT DISTINCT d.tent_id, d.lock_code, d.wifi_name, d.wifi_password
  FROM assigned t JOIN public.tent_access_details d ON d.tent_id = t.assigned_tent
  WHERE t.local_time >= t.arrival + CASE WHEN EXISTS (SELECT 1 FROM confirmed_extras WHERE slug = 'early_checkin')
                                        THEN time '12:00' ELSE time '15:00' END
    AND t.local_time < t.departure + CASE WHEN t.late OR EXISTS (SELECT 1 FROM confirmed_extras WHERE slug = 'late_checkout')
                                         THEN time '12:00' ELSE time '11:00' END
  ORDER BY d.tent_id;
$$;
REVOKE ALL ON FUNCTION public.get_stay_access(uuid) FROM PUBLIC;
-- Guest execution is enabled by the subsequent active-assignment migration.
REVOKE EXECUTE ON FUNCTION public.get_stay_access(uuid) FROM anon, authenticated;
