import { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

interface ButonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: "principal" | "secondaire" | "fantome";
  href?: string;
  nouvelOnglet?: boolean;
  children: ReactNode;
}

export default function Bouton({
  variante = "principal",
  href,
  nouvelOnglet = false,
  children,
  className = "",
  ...props
}: ButonProps) {
  const styles = {
    principal: "bg-argile-clair text-fond shadow-[0_8px_18px_rgba(139,92,246,0.28)] hover:-translate-y-0.5 hover:shadow-lg",
    secondaire: "bg-[#A78BFA] text-fond shadow-sm hover:-translate-y-0.5 hover:shadow-md",
    fantome: "border border-[#C4B5FD] bg-transparent text-argile hover:border-argile-fonce hover:text-fond",
  };

  // Couleur de remplissage violet foncé qui glisse de gauche à droite au survol
  const remplissages = {
    principal: "bg-argile-fonce",
    secondaire: "bg-argile-fonce",
    fantome: "bg-argile-fonce",
  };

  const classesFinales =
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 " +
    styles[variante] +
    " " +
    className;

  const contenu = (
    <>
      <span
        aria-hidden="true"
        className={
          "pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-300 ease-out group-hover:translate-x-0 " +
          remplissages[variante]
        }
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classesFinales}
        target={nouvelOnglet ? "_blank" : undefined}
        rel={nouvelOnglet ? "noopener noreferrer" : undefined}
      >
        {contenu}
      </Link>
    );
  }

  return (
    <button className={classesFinales} {...props}>
      {contenu}
    </button>
  );
}