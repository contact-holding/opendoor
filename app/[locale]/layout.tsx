import CoquilleSite from "@/components/partages/coquille-site";
import BulleWhatsapp from "@/components/partages/bulle-whatsapp";
import BandeauCookies from "@/components/partages/bandeau-cookies";

export default function LayoutPublic({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CoquilleSite>{children}</CoquilleSite>
      <BulleWhatsapp />
      <BandeauCookies />
    </>
  );
}