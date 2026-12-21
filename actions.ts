"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q, tx, user, setSession, SLOT } from "@/lib/db";
import { plot } from "@/lib/plot";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = () => revalidatePath("/", "layout");

export async function login(f: FormData) {
  const [u] = await q("select * from users where username=$1", [s(f, "username")]);
  if (!u || !(await bcrypt.compare(s(f, "password"), u.password))) redirect("/?gagal=1");
  await setSession(u.id);
  redirect("/" + u.role);
}
export async function logout() { (await cookies()).delete("s"); redirect("/"); }

export async function tambahUser(f: FormData) {
  await user("admin");
  for (const line of s(f, "csv").split("\n")) {
    const [un, nama, role, pw] = line.split(",").map(x => x.trim());
    if (!pw || pw.length < 8 || !["asisten", "mahasiswa"].includes(role)) continue;
    await q("insert into users(username,nama,role,password) values($1,$2,$3,$4) on conflict do nothing",
      [un, nama, role, await bcrypt.hash(pw, 8)]);
  }
  done();
}
export async function simpanKetersediaan(f: FormData) {
  const u = await user("mahasiswa");
  if (!(await q("select 1 from periode where buka")).length) return;
  await tx(async c => {
    for (const { h, s: sh, k } of SLOT)
      await c.query(`insert into ketersediaan values($1,$2,$3,$4,$5)
        on conflict(user_id,hari,shift) do update set status=$4, kegiatan=$5`,
        [u.id, h, sh, s(f, k) || "kuliah", s(f, "k" + k)]);
  });
  done();
}
export async function plotting(f: FormData) {
  await user("admin");
  await tx(async c => {
    const cap: Record<string, number> = {};
    for (const { h, s: sh, k } of SLOT) {
      cap[k] = Math.max(0, Number(f.get(k)) || 0) * 5;
      await c.query("update sesi set kelompok=$1 where hari=$2 and shift=$3", [cap[k] / 5, h, sh]);
    }
    const { rows } = await c.query(`select user_id id, array_agg(hari||'-'||shift) slots
      from ketersediaan where status='kosong' group by user_id`);
    await c.query("delete from anggota");
    await c.query("update periode set terbit=false");
    let nomor = 0;
    for (const [k, ids] of Object.entries(plot(rows, cap))) {
      const [h, sh] = k.split("-");
      for (let i = 0; i < ids.length; i++) {
        if (i % 5 === 0) nomor++;
        await c.query("insert into anggota values($1,$2,$3,$4)", [ids[i], h, sh, nomor]);
      }
    }
  });
  done();
}
export async function override(f: FormData) {
  await user("admin");
  // hanya pindah jika mahasiswa kosong di slot kelompok tujuan dan kelompok belum 6 orang
  await q(`insert into anggota(user_id,hari,shift,nomor)
    select u.id, g.hari, g.shift, g.nomor from users u
    join (select hari,shift,nomor from anggota where nomor=$2 group by 1,2,3 having count(*)<6) g on true
    join ketersediaan k on k.user_id=u.id and k.hari=g.hari and k.shift=g.shift and k.status='kosong'
    where u.username=$1
    on conflict(user_id) do update set hari=excluded.hari, shift=excluded.shift, nomor=excluded.nomor`,
    [s(f, "username"), Number(f.get("nomor"))]);
  done();
}
export async function buatJadwal(f: FormData) {
  await user("admin");
  const tgl = s(f, "tanggal");
  await tx(async c => {
    for (const id of [f.get("a"), f.get("b")])
      await c.query("insert into jadwal(user_id,tanggal) values($1,$2) on conflict do nothing", [id, tgl]);
    const { rows } = await c.query("select count(*)::int n from jadwal where tanggal=$1", [tgl]);
    if (rows[0].n > 2) throw new Error("Maksimal 2 asisten per hari");
  });
  done();
}
export async function presensi(f: FormData) {
  const u = await user("asisten");
  // shift 1: 08.30–12.00, shift 2: 12.30–17.00 WIB
  await q(`insert into presensi(jadwal_id,shift)
    select j.id, x.shift from jadwal j, (values (1,time '08:30',time '12:00'),(2,time '12:30',time '17:00')) x(shift,a,b)
    where j.user_id=$1 and j.status='terjadwal'
      and j.tanggal=(now() at time zone 'Asia/Jakarta')::date
      and (now() at time zone 'Asia/Jakarta')::time between x.a and x.b
    on conflict do nothing`, [u.id]);
  done();
}
export async function ajukanTukar(f: FormData) {
  const u = await user("asisten");
  await q(`insert into tukar(asal,tujuan,pemohon,rekan)
    select a.id,b.id,a.user_id,b.user_id from jadwal a, jadwal b
    where a.id=$1 and b.id=$2 and a.user_id=$3 and b.user_id<>$3
      and a.tanggal>current_date and b.tanggal>current_date`, [f.get("asal"), f.get("tujuan"), u.id]);
  done();
}
export async function setujuRekan(f: FormData) {
  const u = await user("asisten");
  await q("update tukar set status='menunggu_admin' where id=$1 and rekan=$2 and status='menunggu_rekan'", [f.get("id"), u.id]);
  done();
}
export async function setujuAdmin(f: FormData) {
  await user("admin");
  await tx(async c => {
    const { rows: [t] } = await c.query("select * from tukar where id=$1 and status='menunggu_admin' for update", [f.get("id")]);
    if (!t) return;
    const a = await c.query("update jadwal set user_id=$1 where id=$2 and user_id=$3", [t.rekan, t.asal, t.pemohon]);
    const b = await c.query("update jadwal set user_id=$1 where id=$2 and user_id=$3", [t.pemohon, t.tujuan, t.rekan]);
    if (!a.rowCount || !b.rowCount) throw new Error("Jadwal sudah berubah");
    await c.query("update tukar set status='disetujui' where id=$1", [t.id]);
    await c.query("insert into notifikasi(user_id,pesan) values($1,$3),($2,$3)", [t.pemohon, t.rekan, "Tukar hari disetujui"]);
  });
  done();
}
export async function shifting(f: FormData) {
  await user("admin");
  await q(`update jadwal j set status='shifting' where id=$1
    and not exists(select 1 from presensi where jadwal_id=j.id)
    and not exists(select 1 from jadwal o where o.tanggal=j.tanggal and o.id<>j.id and o.status='shifting')`, [f.get("id")]);
  done();
}

// Mode demo: hanya aktif bila DEMO_LOGIN=1
export async function loginCepat(f: FormData) {
  const role = s(f, "role");
  if (process.env.DEMO_LOGIN !== "1") redirect("/");
  const [u] = await q("select id,role from users where role=$1 order by id limit 1", [role]);
  if (!u) redirect("/?kosong=1");
  await setSession(u.id);
  redirect("/" + u.role);
}
