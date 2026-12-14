import type { ReactNode } from "react";
import { LegalFooter } from "@/components/legal-footer";
import { Crest } from "@/components/shell";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="page legal">
      <Crest size={32} />
      <h1>{title}</h1>
      {children}
      <LegalFooter />
    </main>
  );
}
