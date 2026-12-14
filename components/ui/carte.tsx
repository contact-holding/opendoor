import { ReactNode } from "react";

export default function Carte({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-ligne/90 bg-fond shadow-[0_8px_30px_rgba(37,51,46,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}