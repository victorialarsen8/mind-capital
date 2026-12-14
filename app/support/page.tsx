import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SUPPORT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <LegalPage title="Support">
      <p>Mind Capital is a daily thought, a library, and a private journal. There is no postal address for support.</p>
      <h2>Write to us</h2>
      <p>{SUPPORT_EMAIL}. TODO: Victoria, replace this address before App Store submission.</p>
      <h2>The daily reminder</h2>
      <p>On the current host the reminder is sent once a day at 04:00 UTC, which is 08:00 in Asia/Dubai. If you choose another clock time, that day’s thought still goes out in the same run. The phone can also schedule its own reminder, and the home-screen widget is added from the phone’s home screen, not from this page.</p>
      <h2>The mentor</h2>
      <p>The mentor answers only when a language-model key is configured for the app. Until then it says so, and it does not invent a reply.</p>
      <h2>Your account</h2>
      <p>You can export your notes from Member settings on the website. You can delete the account from Settings in the phone app, or from Member settings on the website. Deletion removes the journal, voice notes, saved work, and the membership.</p>
    </LegalPage>
  );
}
