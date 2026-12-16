import { filterMembers, loadRoster, membersCsv, parseDir, parseSort, sortMembers } from "@/lib/admin";
import { requireAdmin } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireAdmin();
  const url = new URL(request.url);
  const sort = parseSort(url.searchParams.get("sort") || undefined);
  const dir = parseDir(url.searchParams.get("dir") || undefined, sort);
  const members = sortMembers(filterMembers(await loadRoster(), url.searchParams.get("q") || ""), sort, dir);
  return new Response(membersCsv(members), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"members.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
