import { SelectHTMLAttributes, forwardRef } from "react";

interface OptionSelect {
  valeur: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: OptionSelect[];
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        <label className="mb-2 block text-sm font-semibold text-encre">
          {label}
        </label>
        <select
          ref={ref}
          className={`w-full rounded-xl border border-ligne bg-fond px-4 py-3 text-sm outline-none transition-all focus:border-argile focus:ring-4 focus:ring-argile/10 ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.valeur} value={option.valeur}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;