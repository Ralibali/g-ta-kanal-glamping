import { Link } from "react-router-dom";

export default function GermanVisit({ activities = false }: { activities?: boolean }) {
  return activities ? <section id="aktiviteter" className="bg-sand py-20"><div className="container max-w-3xl space-y-5">
    <h2 className="font-serif text-3xl">Zu Fuß und mit dem Rad am Kanal</h2>
    <p>Gehen Sie vom Zelt zum Hafenbecken und weiter an der Carl-Johan-Schleusentreppe hinunter zum Roxen. Sieben Kammern liegen hier direkt hintereinander. In Richtung Ljungsbro führt der Treidelweg am Kanal entlang. Unterwegs können Sie jederzeit umkehren und zum Abendessen nach Berg zurückkehren.</p>
    <p>Wer die Gegend ohne Auto erkunden möchte, kann die Anreise mit dem Bus ab Linköping planen. Suchen Sie in der Fahrplanauskunft von Östgötatrafiken nach Bergs slussar und prüfen Sie die Rückfahrt für Ihren Reisetag. Die Cafés und Restaurants am Hafen haben im Frühjahr und Herbst eigene Öffnungszeiten.</p>
  </div></section> : <section id="om-oss" className="py-20"><div className="container max-w-3xl space-y-5">
    <h2 className="font-serif text-3xl">Übernachten an der Oscar-Schleuse</h2>
    <p>In Berg verbringen Sie die Nacht in einem eingerichteten Zelt direkt am Göta-Kanal. Am Morgen können Sie zu Fuß zum Hafen oder hinunter an den See gehen. Linköping liegt etwa eine Viertelstunde mit dem Auto entfernt. Wer noch in die Stadt möchte, kann einen Museumsbesuch und einen Abend am Wasser am selben Tag einplanen.</p>
    <h2 className="pt-4 font-serif text-3xl">Was im Preis enthalten ist</h2>
    <p>Bei der Ankunft sind die Betten bezogen. Handtücher, Heizung, Steckdosen, ein kleiner Kühlschrank, Kaffee, Tee und die Endreinigung gehören zur Übernachtung. Das gemeinsame Servicehaus mit Duschen und Toiletten liegt etwa 150 Meter von den Zelten entfernt. Nehmen Sie für den Weg am Abend eine Jacke und geeignete Schuhe mit.</p>
    <p>Das Frühstück der Bäckerei Boställets Vedugnsbageri können Sie für verfügbare Termine dazubuchen. Wählen Sie Ihre Reisedaten und die Anzahl der Gäste, um den Gesamtpreis zu sehen. Zwei der drei Zelte bieten auch Platz für eine Familie. <Link to="/de/boka" className="underline">Termine und Preise ansehen</Link>.</p>
  </div></section>;
}
