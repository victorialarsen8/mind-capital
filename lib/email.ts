import nodemailer from "nodemailer";
import { integrationStatus } from "./config";

export type MailResult = { status: "sent" | "unconfigured" | "failed"; detail: string };

export async function sendMail(input: { to: string; subject: string; text: string }): Promise<MailResult> {
  const status = integrationStatus();
  if (!status.email) {
    return { status: "unconfigured", detail: "Email needs RESEND_API_KEY and EMAIL_FROM, or SMTP_HOST, SMTP_FROM, and credentials." };
  }
  try {
    if (process.env.RESEND_API_KEY?.trim()) {
      const from = process.env.EMAIL_FROM?.trim();
      if (!from) return { status: "unconfigured", detail: "Resend is configured without EMAIL_FROM." };
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
        cache: "no-store",
      });
      if (!response.ok) {
        const body = await response.text();
        return { status: "failed", detail: `Resend returned ${response.status}. ${body.slice(0, 240)}` };
      }
      return { status: "sent", detail: "Sent through Resend." };
    }
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
    });
    return { status: "sent", detail: "Sent through SMTP." };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error ? error.message : "Email failed." };
  }
}
