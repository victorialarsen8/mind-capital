import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SUPPORT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <p>Mind Capital is a private reading practice. These terms are the agreement for the website and the phone app. There is no postal address published for Mind Capital.</p>
      <h2>The membership</h2>
      <p>You create an account with your name, email, and a password. You are responsible for that password. The daily thought, the library, and the journal are for your own use.</p>
      <h2>Your notes</h2>
      <p>What you write in the journal, including voice notes, stays on your account. We do not publish it. A review may quote it only if you allow that. You can export it, and you can delete the account.</p>
      <h2>The mentor</h2>
      <p>If you send a message and a language model is configured, that message is sent to the configured provider so a reply can be written. If you allow it for that message, a journal excerpt is included. If the mentor is not configured, no message is sent to a model.</p>
      <h2>The discussion</h2>
      <p>A short note under a day’s thought is visible to other members. Keep it courteous. You may edit or delete your own note. Report a note, or block a member, from the menu on that note. We may hide or remove a note that breaks these terms. There are no scores and no public ranking.</p>
      <h2>No sale, no ads</h2>
      <p>We do not sell your information. The app does not carry advertising and does not track you across other companies’ apps.</p>
      <h2>Ending the membership</h2>
      <p>In the phone app, open Member, then Settings, then Delete account, and type your email. On the website, use Delete account in Member settings. Deletion is permanent.</p>
      <h2>Contact</h2>
      <p>{SUPPORT_EMAIL}. TODO: Victoria, replace this address before App Store submission.</p>
    </LegalPage>
  );
}
