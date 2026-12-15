export function PlainWords({ plain }: { plain?: { meaning: string; example: string } | null }) {
  if (!plain?.meaning || !plain.example) return null;
  return (
    <section className="reading-section plain-words">
      <h2>In plain words</h2>
      <p>{plain.meaning}</p>
      <p>{plain.example}</p>
    </section>
  );
}
