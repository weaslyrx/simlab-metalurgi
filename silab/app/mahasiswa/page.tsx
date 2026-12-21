import Notif from "@/lib/notif";
import { q, user, SLOT, HARI, jam } from "@/lib/db";
import { simpanKetersediaan, logout } from "../actions";
export default async function Page() {
  const u = await user("mahasiswa");
  const data = await q("select * from ketersediaan where user_id=$1", [u.id]);
  const [p] = await q("select * from periode");
  const [g] = await q("select * from anggota where user_id=$1", [u.id]);
  return (<>
    <h1>{u.nama}</h1><form action={logout}><button>Keluar</button></form>
    <Notif id={u.id} />
    <p>{g && p.terbit ? `Kelompok ${g.nomor}: ${HARI[g.hari]}, ${jam(g.shift)}` : "Kelompok belum ditentukan."}</p>
    <h2>Ketersediaan jadwal: {p.nama}</h2>{!p.buka && <p>Pengisian sudah ditutup.</p>}
    <form action={simpanKetersediaan}>
      {SLOT.map(({ h, s, k }) => { const d = data.find(x => x.hari === h && x.shift === s); return (
        <div key={k}>{HARI[h]} {jam(s)}
          <select name={k} defaultValue={d?.status ?? "kuliah"}>
            <option value="kosong">Kosong</option><option value="kuliah">Kuliah</option><option value="eksternal">Kegiatan eksternal</option>
          </select>
          <input name={"k" + k} placeholder="Nama kegiatan (aslab, BEM, …)" defaultValue={d?.kegiatan ?? ""} />
        </div>); })}
      <button disabled={!p.buka}>Simpan ketersediaan</button>
    </form>
  </>);
}
