"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, tx, user, anyUser } from "@/lib/db";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = () => revalidatePath("/", "layout");
async function admin(sql: string, p: unknown[]) { await user("admin"); await q(sql, p); done(); }

export async function simpanLab(f: FormData) {
  const id = s(f, "id"), v = [s(f, "kode"), s(f, "nama")];
  await admin(id ? "update laboratorium set kode=$1,nama=$2 where id=$3" : "insert into laboratorium(kode,nama) values($1,$2) on conflict do nothing", id ? [...v, id] : v);
}
export async function hapusLab(f: FormData) { await admin("delete from laboratorium where id=$1", [s(f, "id")]); }
export async function simpanRuang(f: FormData) {
  const id = s(f, "id"), v = [s(f, "lab"), s(f, "nama"), s(f, "kapasitas")];
  await admin(id ? "update ruangan set lab_id=$1,nama=$2,kapasitas=$3 where id=$4" : "insert into ruangan(lab_id,nama,kapasitas) values($1,$2,$3)", id ? [...v, id] : v);
}
export async function hapusRuang(f: FormData) { await admin("delete from ruangan where id=$1", [s(f, "id")]); }
export async function tautkan(f: FormData) {
  await admin("insert into laboran_lab values($1,$2) on conflict do nothing", [s(f, "user"), s(f, "lab")]);
}
export async function lepas(f: FormData) {
  await admin("delete from laboran_lab where user_id=$1 and lab_id=$2", [s(f, "user"), s(f, "lab")]);
}
export async function ubahUser(f: FormData) {
  const pw = s(f, "password");
  await admin("update users set nama=$1, password=coalesce($2,password) where id=$3 and role<>'admin'",
    [s(f, "nama"), pw.length >= 8 ? await bcrypt.hash(pw, 8) : null, s(f, "id")]);
}
export async function hapusUser(f: FormData) {
  await user("admin");
  const id = s(f, "id");
  // pengguna yang sudah punya riwayat piket tidak dihapus
  await tx(async c => {
    const { rowCount } = await c.query("select 1 from jadwal where user_id=$1 limit 1", [id]);
    if (rowCount) return;
    await c.query("delete from anggota where user_id=$1", [id]);
    await c.query("delete from ketersediaan where user_id=$1", [id]);
    await c.query("delete from users where id=$1 and role<>'admin'", [id]);
  });
  done();
}
export async function aturPeriode(f: FormData) {
  await admin("update periode set nama=$1, buka=$2", [s(f, "nama"), f.has("buka")]);
}
export async function terbitkan() {
  await user("admin");
  await tx(async c => {
    const { rowCount } = await c.query("update periode set terbit=true, buka=false where not terbit");
    if (rowCount) await c.query("insert into notifikasi(user_id,pesan) select user_id,'Jadwal praktikum sudah terbit' from anggota");
  });
  done();
}
export async function tolakTukar(f: FormData) {
  const u = await anyUser();
  const id = s(f, "id");
  await q(`with t as (update tukar set status='ditolak' where id=$1 and status like 'menunggu%' and ($2 or rekan=$3) returning pemohon)
    insert into notifikasi(user_id,pesan) select pemohon,'Permintaan tukar hari ditolak' from t`, [id, u.role === "admin", u.id]);
  done();
}
export async function gantiPassword(f: FormData) {
  const u = await anyUser();
  const [row] = await q("select password from users where id=$1", [u.id]);
  const baru = s(f, "baru");
  if (baru.length < 8 || !(await bcrypt.compare(s(f, "lama"), row.password))) redirect("/akun?hasil=gagal");
  await q("update users set password=$1 where id=$2", [await bcrypt.hash(baru, 8), u.id]);
  redirect("/akun?hasil=ok");
}
