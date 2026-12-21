import Notif from "@/lib/notif";
import { tolakTukar } from "../actions2";
import { q, user } from "@/lib/db";
import { presensi, ajukanTukar, setujuRekan, logout } from "../actions";
export default async function Page() {
  const u = await user("asisten");
  const jadwal = await q(`select j.id, j.user_id, u.nama, to_char(tanggal,'YYYY-MM-DD') tgl, status,
    (select string_agg(shift::text, ', ' order by shift) from presensi where jadwal_id=j.id) hadir
    from jadwal j join users u on u.id=user_id where tanggal>=date_trunc('month',current_date) order by tanggal`);
  const masuk = await q("select id from tukar where rekan=$1 and status='menunggu_rekan'", [u.id]);
  const opsi = (mine: boolean) => jadwal.filter(j => (j.user_id === u.id) === mine)
    .map(j => <option key={j.id} value={j.id}>{j.tgl} {j.nama}</option>);
  return (<>
    <header className="bar"><h1>{u.nama}</h1><form action={logout}><button>Keluar</button></form></header>
    <Notif id={u.id} />
    <form action={presensi}><button>Presensi sekarang</button></form>
    <section><table><tbody>
      <tr><th>Tanggal</th><th>Asisten</th><th>Status</th><th>Shift hadir</th></tr>
      {jadwal.map(j => <tr key={j.id}><td>{j.tgl}</td><td>{j.nama}</td><td>{j.status}</td><td>{j.hadir ?? "-"}</td></tr>)}
    </tbody></table></section>
    <section className="card">
    <h2>Tukar hari</h2>
    <form action={ajukanTukar}><select name="asal">{opsi(true)}</select> dengan <select name="tujuan">{opsi(false)}</select><button>Ajukan</button></form>
    {masuk.map(t => <form key={t.id} action={setujuRekan}><input type="hidden" name="id" value={t.id} />Permintaan tukar #{t.id}<button>Setujui</button><button formAction={tolakTukar}>Tolak</button></form>)}
    </section>
  </>);
}
