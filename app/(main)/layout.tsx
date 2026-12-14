import { boot } from "@/lib/boot";
import { requireUser } from "@/lib/guard";
import { unreadCount } from "@/lib/store";
import { Shell } from "@/components/shell";
import { Pwa } from "@/components/pwa";

export const dynamic = "force-dynamic";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await boot();
  const user = await requireUser();
  const unread = await unreadCount(user.id);
  return (
    <Shell name={user.name} unread={unread} theme={user.theme}>
      <Pwa />
      {children}
    </Shell>
  );
}
