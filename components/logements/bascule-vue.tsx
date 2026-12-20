"use client";

import { List, Map } from "lucide-react";

type Vue = "liste" | "carte";

export default function BasculeVue({
  vue,
  onChangerVue,
}: {
  vue: Vue;
  onChangerVue: (vue: Vue) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C7F0] bg-fond/90 p-1.5 shadow-[0_8px_24px_rgba(97,24,165,0.08)] backdrop-blur-md">
      <button
        type="button"
        onClick={() => onChangerVue("liste")}
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ease-out active:scale-95 ${
          vue === "liste"
            ? "bg-argile text-fond shadow-[0_6px_16px_rgba(97,24,165,0.28)]"
            : "text-encre/65 hover:bg-sable/70 hover:text-argile"
        }`}
      >
        <List
          className={`h-4 w-4 transition-transform duration-300 ${
            vue === "liste" ? "scale-110" : ""
          }`}
        />
        Liste
      </button>
      <button
        type="button"
        onClick={() => onChangerVue("carte")}
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ease-out active:scale-95 ${
          vue === "carte"
            ? "bg-argile text-fond shadow-[0_6px_16px_rgba(97,24,165,0.28)]"
            : "text-encre/65 hover:bg-sable/70 hover:text-argile"
        }`}
      >
        <Map
          className={`h-4 w-4 transition-transform duration-300 ${
            vue === "carte" ? "scale-110" : ""
          }`}
        />
        Carte
      </button>
    </div>
  );
}
