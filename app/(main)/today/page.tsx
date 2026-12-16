import Link from "next/link";
import { notFound } from "next/navigation";
import { Discussion } from "@/components/discussion";
import { TodayCard } from "@/components/today-card";
import { hasBackground } from "@/lib/background";
import { appearanceById } from "@/lib/appearance";
import { loadDaily } from "@/lib/daily";
import { requireUser } from "@/lib/guard";
import { editionNumber } from "@/lib/membership";
import { themeById } from "@/lib/themes";
import { formatLongDate, zonedClock } from "@/lib/time";
import { isBookmarked } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const today = zonedClock(user.timezone).localDate;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date || "") ? params.date! : today;
  if (date > today) notFound();
  let daily: Awaited<ReturnType<typeof loadDaily>>;
  try {
    daily = await loadDaily(user, date);
  } catch {
    return (
      <div className="page">
        <div className="notice">Today&apos;s thought is not ready yet.</div>
      </div>
    );
  }
  if (!daily) {
    const joined = zonedClock(user.timezone, new Date(user.createdAt)).localDate;
    if (date < joined) {
      return (
        <div className="page">
          <p className="kicker">Before you arrived</p>
          <p>This date is earlier than your membership. The shelves are still open.</p>
          <Link className="text-link" href="/explore">Browse the library</Link>
        </div>
      );
    }
    return (
      <div className="page">
        <p className="kicker">This day</p>
        <p>There is no card for this day. The library is open.</p>
        <Link className="text-link" href="/explore">Browse the library</Link>
      </div>
    );
  }
  const { thought, perspective, question, angleLabel } = daily;
  const theme = themeById(thought.theme);
  const saved = await isBookmarked(user.id, "thought", thought.id);
  const attribution = thought.attribution || "Mind Capital";
  const edition = editionNumber(date);
  const dateLabel = formatLongDate(date);
  const themeLine = `${theme?.name ?? "Thought"} · ${thought.subtopic}`;
  const look = appearanceById(user.profile.cardTheme);
  const userBackground = user.profile.cardBackground === "own" && await hasBackground(user.id);
  const face = user.theme === "dark" ? look.dark : look.light;
  return (
    <>
    <TodayCard
      look={look}
      edition={edition}
      date={date}
      dateLabel={dateLabel}
      text={thought.text}
      attribution={attribution}
      sourceDetail={thought.sourceDetail}
      quoteType={thought.quoteType}
      certainty={thought.certainty}
      verificationStatus={thought.verificationStatus}
      angleLabel={angleLabel}
      themeLine={themeLine}
      perspective={perspective}
      question={question}
      thinkerSlug={thought.thinkerSlug}
      saved={saved}
      thoughtId={thought.id}
      deeper={thought.goDeeper}
      plainWords={thought.plainWords}
      share={{ dateLabel, edition, theme: themeLine, text: thought.text, attribution, source: thought.sourceDetail, perspective, question, front: face.cardFront, ink: face.cardFrontInk, muted: face.cardFrontMuted, accent: face.accent }}
      fontStyle={user.profile.fontStyle}
      textSize={user.profile.textSize}
      cardFinish={user.profile.cardFinish}
      userBackground={userBackground}
    />
    <Discussion thoughtId={thought.id} localDate={date} label={date === today ? "Today's discussion" : "Discussion"} />
    </>
  );
}
