"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f7f3ec", color: "#2a2420", fontFamily: "Georgia, serif" }}>
        <main style={{ maxWidth: 640, margin: "0 auto", padding: "4.5rem 1.25rem" }}>
          <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", fontSize: "0.75rem", color: "#6e2433", fontFamily: "Helvetica Neue, sans-serif" }}>Mind Capital</p>
          <h1 style={{ fontWeight: 500, fontSize: "2.6rem", margin: "0.4rem 0 0.8rem" }}>This page didn&apos;t load.</h1>
          <p style={{ fontFamily: "Helvetica Neue, sans-serif", fontSize: "1rem" }}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: "1.2rem", background: "transparent", color: "#6e2433", border: 0, borderBottom: "1px solid #b8956c", padding: "0.2rem 0", font: "inherit", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
