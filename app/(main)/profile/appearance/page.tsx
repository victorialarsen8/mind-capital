import { AppearancePicker } from "@/components/appearance-picker";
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
      <h1 className="serif" style={{ fontSize: "2rem", fontWeight: 500, margin: "0 0 0.4rem" }}>Appearance</h1>
      <p className="muted">The card face, the ground behind it, and the home-screen widget. Colour themes are read from the library, so a new one does not need a new build of the site.</p>
      <AppearancePicker
        themes={themes}
        current={user.profile.cardTheme}
        quote={quote}
        attribution={attribution}
        edition={editionNumber(today)}
        dateLabel={formatLongDate(today)}
      />
    </div>
  );
}
