"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page" style={{ paddingTop: "4rem" }}>
      <p className="kicker">Something failed</p>
      <h1 className="serif" style={{ fontSize: "2.6rem" }}>The page could not be completed.</h1>
      <p>{error.message}</p>
      <button className="btn" type="button" onClick={() => reset()}>Try again</button>
    </main>
  );
}
