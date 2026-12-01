import entrance from "@/assets/img_9376.webp";
import interior from "@/assets/glamping-interior-beds.jpg";

export default function LandingPhotos() {
  return <div className="mb-9 grid grid-cols-2 gap-3">
    <img className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" src={entrance} alt="Gångvägen fram till tälten vid Bergs slussar" />
    <img className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" src={interior} alt="Bäddad säng inne i ett glampingtält" />
  </div>;
}
