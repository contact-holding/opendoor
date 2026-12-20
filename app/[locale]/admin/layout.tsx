import MenuLateral from "@/components/partages/menu-lateral";

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-encre/[0.02] md:flex-row">
      <MenuLateral espace="admin" />
      <main className="flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}