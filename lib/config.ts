export function integrationStatus() {
  const email = Boolean(process.env.RESEND_API_KEY?.trim() || (process.env.SMTP_HOST?.trim() && process.env.SMTP_FROM?.trim()));
  const push = Boolean(process.env.VAPID_PUBLIC_KEY?.trim() && process.env.VAPID_PRIVATE_KEY?.trim() && process.env.VAPID_SUBJECT?.trim());
  const llm = Boolean(process.env.LLM_API_KEY?.trim() && process.env.LLM_BASE_URL?.trim() && process.env.LLM_MODEL?.trim());
  return {
    database: process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim() ? "Remote libSQL database" : "Local SQLite file at data/app.db",
    databaseRemote: Boolean(process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim()),
    llm,
    llmProvider: process.env.LLM_PROVIDER?.trim() || "compatible",
    llmModel: process.env.LLM_MODEL?.trim() || "",
    email,
    emailChannel: process.env.RESEND_API_KEY?.trim() ? "Resend" : process.env.SMTP_HOST?.trim() ? "SMTP" : "",
    push,
    cronSecret: Boolean(process.env.CRON_SECRET?.trim()),
    scheduler: process.env.SCHEDULER_ENABLED !== "false",
    appUrl: process.env.APP_URL?.trim() || "http://localhost:3000",
    aiDaily: process.env.ALLOW_AI_DAILY === "true",
  };
}

export function adminEmailList() {
  return (process.env.ADMIN_EMAILS || "victoria@divadubai.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function roleForEmail(email: string): "admin" | "member" {
  return adminEmailList().includes(email.trim().toLowerCase()) ? "admin" : "member";
}
