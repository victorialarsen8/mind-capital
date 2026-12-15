import { AppearancePicker } from "@/components/appearance-picker";
import { hasBackground } from "@/lib/background";
import { MemberNav } from "@/components/section-nav";
import { appearanceById, loadAppearance } from "@/lib/appearance";
import { loadDaily } from "@/lib/daily";
import { requireUser } from "@/lib/guard";
import { editionNumber } from "@/lib/membership";
import { formatLongDate, zonedClock } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function AppearancePage() {
  const user = await requireUser();
  const today = zonedClock(user.timezone).localDate;
  let quote = "Learning without thought is labour lost; thought without learning is perilous.";
  let attribution = "Confucius";
  try {
    const daily = await loadDaily(user, today);
    if (daily) {
      quote = daily.thought.text;
      attribution = daily.thought.attribution || "Mind Capital";
    }
  } catch {
    quote = appearanceById(user.profile.cardTheme).name;
  }
  const themes = loadAppearance().map((theme) => ({
    id: theme.id,
    name: theme.name,
    description: theme.description,
    ornament: theme.ornament,
    artwork: theme.artwork,
    light: theme.light,
    dark: theme.dark,
  }));
  return (
    <div className="page page-wide">
      <MemberNav />
      <h1 className="serif" style={{ fontSize: "2rem", fontWeight: 500, margin: "0 0 1rem" }}>Appearance</h1>
      <AppearancePicker
        themes={themes}
        current={user.profile.cardTheme}
        fontStyle={user.profile.fontStyle}
        textSize={user.profile.textSize}
        cardFinish={user.profile.cardFinish}
        cardBackground={user.profile.cardBackground}
        hasBackground={await hasBackground(user.id)}
        quote={quote}
        attribution={attribution}
        edition={editionNumber(today)}
        dateLabel={formatLongDate(today)}
      />
    </div>
  );
}
