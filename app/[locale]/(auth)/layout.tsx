import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-sable/30 px-6">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-encre-douce transition-colors hover:text-encre"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour à l'accueil</span>
        </Link>
        <Link href="/" className="mb-8 flex justify-center">
          <img
            src="/images/accueil/icone-opendoor.png"
            alt="Open Doors"
            className="h-16 w-auto"
          />
        </Link>
        <div className="rounded-2xl border border-ligne bg-fond p-8 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}