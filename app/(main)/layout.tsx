import { boot } from "@/lib/boot";
import { requireUser } from "@/lib/guard";
import { greeting } from "@/lib/membership";
import { unreadCount } from "@/lib/store";
import { Shell } from "@/components/shell";
import { Pwa } from "@/components/pwa";

export const dynamic = "force-dynamic";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await boot();
  const user = await requireUser();
  const unread = await unreadCount(user.id);
  return (
    <Shell greeting={greeting(user.name, user.timezone)} unread={unread} theme={user.theme}>
      <Pwa />
      {children}
    </Shell>
  );
}
