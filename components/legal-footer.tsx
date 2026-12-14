import Link from "next/link";

export function LegalFooter() {
  return (
    <footer className="legal-footer">
      <Link href="/privacy">Privacy</Link>
      <Link href="/terms">Terms</Link>
      <Link href="/support">Support</Link>
    </footer>
  );
}
