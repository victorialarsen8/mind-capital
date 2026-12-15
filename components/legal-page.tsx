import type { ReactNode } from "react";
import { LegalFooter } from "@/components/legal-footer";
import { Lockup } from "@/components/shell";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="page legal">
      <Lockup width={168} />
      <h1>{title}</h1>
      {children}
      <LegalFooter />
    </main>
  );
}
