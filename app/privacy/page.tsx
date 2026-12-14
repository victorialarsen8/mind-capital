import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SUPPORT_EMAIL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <p>Mind Capital is a private reading and journal. This page describes what the app stores, and what it does not. There is no postal address published for Mind Capital.</p>
      <h2>Account</h2>
      <p>When you create a membership we store your name, email address, and a scrypt hash of your password. We do not store the password itself. We also store the time zone, the delivery time you choose, whether you prefer light, dark, or the system appearance, and the card theme you pick.</p>
      <h2>What you write</h2>
      <p>Journal entries, tags, guided answers, and optional voice notes stay on your account. So do bookmarks, reading marks, exercises, conclusions, challenge answers, and reviews you generate. A review quotes the journal only if you have turned that permission on.</p>
      <h2>Mentor</h2>
      <p>The mentor sends a prompt to the language-model provider configured for the app only when you send a message and that provider is switched on. If you explicitly allow it for that message, a journal note you already wrote can be included. If the mentor is not configured, nothing is sent to a model. Conversations are kept only when you choose to keep them.</p>
      <h2>Reminders</h2>
      <p>If you turn notifications on, we store a web-push subscription or an Expo push token so the daily thought can be delivered. The token is used only for that delivery.</p>
      <h2>What we do not do</h2>
      <p>There are no advertisements, no advertising identifiers, and no tracking across other companies’ apps or sites. We do not sell personal information. We do not collect location, contacts, photos, health data, or payment details. The app discusses money and decisions as reading. It does not connect to a bank.</p>
      <h2>Where it is kept</h2>
      <p>The site is hosted on Vercel. The database is Turso (libSQL). If email is configured, messages go through Resend or the SMTP server that was set. If a language model is configured, prompts go only to that provider. Push delivery uses Expo’s push service and, for the browser, the web-push service.</p>
      <h2>Deletion and export</h2>
      <p>In the phone app, open Member, then Settings, then Delete account. Type your email to confirm. That removes the membership and the data attached to it, including the journal and voice notes. On the website the same control is in Member settings. You can export your data before you delete it.</p>
      <h2>Contact</h2>
      <p>Questions about this notice: {SUPPORT_EMAIL}. TODO: Victoria, replace this address before App Store submission.</p>
    </LegalPage>
  );
}
