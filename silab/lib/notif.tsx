import { q } from "./db";
export default async function Notif({ id }: { id: number }) {
  const rows = await q("select id,pesan from notifikasi where user_id=$1 order by waktu desc limit 5", [id]);
  return <><p><a href="/akun">Ganti kata sandi</a></p>{rows.length > 0 && <ul>{rows.map(n => <li key={n.id}>{n.pesan}</li>)}</ul>}</>;
}
