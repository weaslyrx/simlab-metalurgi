import { Pool, PoolClient } from "pg";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
export async function tx(fn: (c: PoolClient) => Promise<void>) {
  const c = await pool.connect();
  try { await c.query("begin"); await fn(c); await c.query("commit"); }
  catch (e) { await c.query("rollback"); throw e; }
  finally { c.release(); }
}
const key = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET minimal 32 karakter");
  return new TextEncoder().encode(s);
};
export async function setSession(id: number) {
  const t = await new SignJWT({ id }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("8h").sign(key());
  (await cookies()).set("s", t, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
}
export async function user(role: "admin" | "asisten" | "mahasiswa") {
  let id = 0;
  try { id = (await jwtVerify((await cookies()).get("s")?.value ?? "", key())).payload.id as number; } catch {}
  const [u] = await q("select id,nama,role from users where id=$1", [id]);
  if (!u || u.role !== role) redirect("/");
  return u as { id: number; nama: string };
}
export async function anyUser() {
  let id = 0;
  try { id = (await jwtVerify((await cookies()).get("s")?.value ?? "", key())).payload.id as number; } catch {}
  const [u] = await q("select id,nama,role from users where id=$1", [id]);
  if (!u) redirect("/");
  return u as { id: number; nama: string; role: string };
}
export const HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const SLOT = [1,2,3,4,5,6].flatMap(h => [1,2].map(s => ({ h, s, k: `${h}-${s}` })));
export const jam = (s: number) => (s === 1 ? "08.00–12.00" : "13.00–17.00");
