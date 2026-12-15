"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page" style={{ paddingTop: "4rem" }}>
      <p className="kicker">A moment</p>
      <h1 className="serif" style={{ fontSize: "2.6rem" }}>This page didn&apos;t load.</h1>
      <p>Please try again in a moment.</p>
      <button className="btn" type="button" onClick={() => reset()}>Try again</button>
    </main>
  );
}
