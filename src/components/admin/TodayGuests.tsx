import { CheckCircle2, Clock, ExternalLink, LogIn, LogOut, MessageSquare, Phone, Users } from "lucide-react";
import { TENT_BY_ID } from "@/cleaning/config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clockTime, partyLabel, type TodayGuest } from "@/lib/today-guests";

const tentLabel = (tentId: string) => {
  const tent = TENT_BY_ID[tentId];
  return tent ? `Tält ${tent.no} · ${tent.name}` : tentId;
};

function GuestRow({ guest, kind }: { guest: TodayGuest; kind: "arrival" | "departure" }) {
  const dial = guest.phone?.replace(/[^\d+]/g, "") ?? "";
  return (
    <li className="rounded-lg border border-border/60 bg-background p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{guest.name}</p>
          <p className="text-xs text-muted-foreground">
            {guest.tents.map(tentLabel).join(" + ")} · {partyLabel(guest.adults, guest.children)}
          </p>
        </div>
        {kind === "arrival" &&
          (guest.checkedInAt ? (
            <Badge className="shrink-0 bg-emerald-600 text-white hover:bg-emerald-600">
              <CheckCircle2 className="mr-1 h-3 w-3" /> Incheckad {clockTime(guest.checkedInAt)}
            </Badge>
          ) : (
            <Badge variant="outline" className="shrink-0">Väntas</Badge>
          ))}
        {kind === "departure" && guest.lateCheckout && (
          <Badge className="shrink-0 bg-amber-500 text-white hover:bg-amber-500">
            <Clock className="mr-1 h-3 w-3" /> Sen utcheckning
          </Badge>
        )}
      </div>
      {kind === "arrival" && guest.note && (
        <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-xs text-muted-foreground">{guest.note}</p>
      )}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {guest.manageUrl && (
          <Button variant="outline" size="sm" className="h-9" asChild>
            <a
              href={guest.manageUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Hantera bokningen för ${guest.name} i StayBoost`}
            >
              Hantera <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </Button>
        )}
        {dial && (
          <>
            <Button variant="outline" size="icon" className="h-9 w-9" asChild>
              <a href={`tel:${dial}`} aria-label={`Ring ${guest.name}`} title={guest.phone ?? undefined}>
                <Phone className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" size="icon" className="h-9 w-9" asChild>
              <a href={`sms:${dial}`} aria-label={`Skicka sms till ${guest.name}`} title={guest.phone ?? undefined}>
                <MessageSquare className="h-4 w-4" />
              </a>
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

function Section({
  title,
  icon: Icon,
  guests,
  kind,
  empty,
}: {
  title: string;
  icon: typeof LogIn;
  guests: TodayGuest[];
  kind: "arrival" | "departure";
  empty: string;
}) {
  return (
    <section aria-label={title}>
      <h3 className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {title} · {guests.length}
      </h3>
      {guests.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/60 p-3 text-xs text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {guests.map((guest) => (
            <GuestRow key={guest.bookingNumber} guest={guest} kind={kind} />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Who arrives and who leaves today, whether arrivals have checked in on the
 * website, and buttons to call, text or open the booking in StayBoost.
 */
export function TodayGuests({
  arrivals,
  departures,
  checkedIn,
}: {
  arrivals: TodayGuest[];
  departures: TodayGuest[];
  checkedIn: number;
}) {
  return (
    <Card className="border-border/50">
      <CardHeader className="px-4 py-3">
        <CardTitle className="flex items-center justify-between gap-2 font-serif text-sm">
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" /> Dagens gäster
          </span>
          {arrivals.length > 0 && (
            <span className="font-sans text-xs font-normal text-muted-foreground">
              {checkedIn} av {arrivals.length} incheckade
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 px-4 pb-4 lg:grid-cols-2">
        <Section title="Ankommer idag" icon={LogIn} guests={arrivals} kind="arrival" empty="Inga ankomster idag." />
        <Section title="Reser idag" icon={LogOut} guests={departures} kind="departure" empty="Inga avresor idag." />
      </CardContent>
    </Card>
  );
}
