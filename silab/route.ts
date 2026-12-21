import { user } from "@/lib/db";
import { rekap } from "@/lib/rekap";
export async function GET(req: Request) {
  await user("admin");
  const p = new URL(req.url).searchParams;
  const rows = await rekap(p.get("dari") ?? "", p.get("sampai") ?? "");
  const sel = (v: unknown) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const csv = ["username,nama,jam", ...rows.map(r => [r.username, r.nama, r.total].map(sel).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="rekap-piket.csv"' } });
}
