import ObservateurScroll from "@/components/partages/observateur-scroll";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-entree">
      <ObservateurScroll />
      {children}
    </div>
  );
}
