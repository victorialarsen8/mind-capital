import { DIFFICULTIES, GOALS, LEARNING_STYLES, THEMES } from "@/lib/themes";
import type { Profile } from "@/lib/profile";

export function PreferenceFields({
  profile,
  timezone,
  deliveryTime,
  thinkers,
}: {
  profile: Profile;
  timezone: string;
  deliveryTime: string;
  thinkers: { slug: string; name: string }[];
}) {
  const zones = ["Asia/Dubai", ...Intl.supportedValuesOf("timeZone").filter((zone) => zone !== "Asia/Dubai")];
  return (
    <div className="stack">
      <label>Professional background<textarea name="professionalBackground" defaultValue={profile.professionalBackground} /></label>
      <label>Personal ambition<textarea name="personalAmbition" defaultValue={profile.personalAmbition} /></label>
      <label>Business ambition<textarea name="businessAmbition" defaultValue={profile.businessAmbition} /></label>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="kicker">Interests</legend>
        {THEMES.map((theme) => (
          <label key={theme.id} className="check"><input type="checkbox" name="interests" value={theme.id} defaultChecked={profile.interests.includes(theme.id)} />{theme.name}</label>
        ))}
      </fieldset>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="kicker">Goals</legend>
        {GOALS.map((goal) => (
          <label key={goal.id} className="check"><input type="checkbox" name="goals" value={goal.id} defaultChecked={profile.goals.includes(goal.id)} />{goal.label}</label>
        ))}
      </fieldset>
      <label>Learning style
        <select name="learningStyle" defaultValue={profile.learningStyle}>
          {LEARNING_STYLES.map((style) => <option key={style.id} value={style.id}>{style.label}</option>)}
        </select>
      </label>
      <label>Difficulty
        <select name="difficulty" defaultValue={profile.difficulty}>
          {DIFFICULTIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <label>Areas to improve, separated by commas<input name="areasToImprove" type="text" defaultValue={profile.areasToImprove.join(", ")} /></label>
      <label>Daily reading time, in minutes<input name="dailyReadingMinutes" type="number" min={5} max={180} defaultValue={profile.dailyReadingMinutes} /></label>
      <fieldset style={{ border: 0, padding: 0, maxHeight: 240, overflow: "auto" }}>
        <legend className="kicker">Favourite thinkers</legend>
        {thinkers.map((thinker) => (
          <label key={thinker.slug} className="check"><input type="checkbox" name="favouriteThinkers" value={thinker.slug} defaultChecked={profile.favouriteThinkers.includes(thinker.slug)} />{thinker.name}</label>
        ))}
      </fieldset>
      <label>Time zone
        <select name="timezone" defaultValue={timezone}>
          {zones.map((zone) => <option key={zone}>{zone}</option>)}
        </select>
      </label>
      <input type="hidden" name="cardTheme" value={profile.cardTheme} />
      <label>How the daily thought arrives
        <select name="deliveryChoice" defaultValue={profile.deliveryChoice}>
          <option value="notification">A daily reminder</option>
          <option value="widget">A home-screen widget</option>
          <option value="both">Reminder and widget</option>
          <option value="none">Neither</option>
        </select>
      </label>
      <p className="small muted">The reminder uses the delivery time above, 08:00 in Asia/Dubai unless you change it. On the phone, the widget is added from the home screen: touch and hold, then Widgets, then Mind Capital. This website keeps web push, and does not place a widget.</p>
      <label>Thought delivery time<input name="deliveryTime" type="time" defaultValue={deliveryTime} /></label>
      <label>Reflection reminder<input name="reflectionTime" type="time" defaultValue={profile.reflectionTime} /></label>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="kicker">Notifications</legend>
        <label className="check"><input type="checkbox" name="thoughtOfDay" defaultChecked={profile.notifications.thoughtOfDay} /> Your Thought of the Day is ready</label>
        <label className="check"><input type="checkbox" name="reflection" defaultChecked={profile.notifications.reflection} /> Your daily reflection awaits</label>
        <label className="check"><input type="checkbox" name="weeklyReview" defaultChecked={profile.notifications.weeklyReview} /> Your weekly intellectual review is available</label>
        <label className="check"><input type="checkbox" name="mentalModel" defaultChecked={profile.notifications.mentalModel} /> Explore today&apos;s mental model, on Wednesdays</label>
        <label className="check"><input type="checkbox" name="revisit" defaultChecked={profile.notifications.revisit} /> Revisit an interesting previous reflection, on Fridays</label>
        <label className="check"><input type="checkbox" name="emailNotes" defaultChecked={profile.notifications.email} /> Also send these by email</label>
        <label className="check"><input type="checkbox" name="pushNotes" defaultChecked={profile.notifications.push} /> Also send these as web push</label>
      </fieldset>
      <label className="check"><input type="checkbox" name="allowJournalInReviews" defaultChecked={profile.allowJournalInReviews} /> Allow weekly and monthly reviews to quote my journal. Off by default.</label>
    </div>
  );
}
