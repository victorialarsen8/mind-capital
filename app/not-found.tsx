import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page" style={{ paddingTop: "4rem" }}>
      <p className="kicker">404</p>
      <h1 className="serif" style={{ fontSize: "3rem" }}>That page is not in the library.</h1>
      <Link className="btn" href="/today">Return to today</Link>
    </main>
  );
}
