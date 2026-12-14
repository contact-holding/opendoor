"use client";

import { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  ouvert: boolean;
  onFermer: () => void;
  titre: string;
  children: ReactNode;
}

export default function Modal({ ouvert, onFermer, titre, children }: ModalProps) {
  if (!ouvert) return null;

  return (
    <div className="animate-fond fixed inset-0 z-[100] flex items-center justify-center bg-encre/55 px-4 py-6 backdrop-blur-sm">
      <div className="animate-modale w-full max-w-md rounded-3xl border border-white/70 bg-fond p-6 shadow-[0_24px_80px_rgba(18,28,24,0.24)] sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg">{titre}</h3>
          <button onClick={onFermer} aria-label="Fermer">
            <X className="h-5 w-5 text-encre/60" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}