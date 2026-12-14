import { InputHTMLAttributes, forwardRef } from "react";

interface ChampTexteProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  erreur?: string;
}

const ChampTexte = forwardRef<HTMLInputElement, ChampTexteProps>(
  ({ label, erreur, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        <label className="mb-2 block text-sm font-semibold text-encre">
          {label}
        </label>
        <input
          ref={ref}
          className={`w-full rounded-xl border bg-fond px-4 py-3 text-sm outline-none transition-all placeholder:text-encre/40 focus:ring-4 focus:ring-argile/10 ${erreur ? "border-red-400" : "border-ligne focus:border-argile"
            } ${className}`}
          {...props}
        />
        {erreur && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-red-600">{erreur}</p>}
      </div>
    );
  }
);

ChampTexte.displayName = "ChampTexte";
export default ChampTexte;