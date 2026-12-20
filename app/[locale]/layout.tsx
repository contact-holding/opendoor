import CoquilleSite from "@/components/partages/coquille-site";
import BandeauCookies from "@/components/partages/bandeau-cookies";

export default function LayoutPublic({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CoquilleSite>{children}</CoquilleSite>
      <BandeauCookies />
    </>
  );
}
