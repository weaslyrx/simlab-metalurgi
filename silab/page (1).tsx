import { q, user, SLOT, HARI, jam } from "@/lib/db";
import { rekap as ambilRekap } from "@/lib/rekap";
import { aturPeriode, terbitkan, tolakTukar } from "../actions2";
import * as A from "../actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ dari?: string; sampai?: string }> }) {
  const { dari = "", sampai = "" } = await searchParams;
  const [p] = await q("select * from periode");
  await user("admin");
  const [sesi, anggota, sisa, asisten, jadwal, tukar, rekap] = await Promise.all([
    q("select * from sesi"),
    q("select a.*,u.username,u.nama from anggota a join users u on u.id=user_id order by nomor"),
    q("select username,nama from users where role='mahasiswa' and id not in(select user_id from anggota)"),
    q("select id,nama from users where role='asisten' order by nama"),
    q("select j.id,nama,to_char(tanggal,'YYYY-MM-DD') tgl,status from jadwal j join users u on u.id=user_id where tanggal>=date_trunc('month',current_date) order by tanggal"),
    q("select t.id,a.nama pemohon,b.nama rekan from tukar t join users a on a.id=pemohon join users b on b.id=rekan where status='menunggu_admin'"),
    ambilRekap(dari, sampai),
  ]);
  const pilih = (n: string) => <select name={n}>{asisten.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}</select>;
  const btn = (action: (f: FormData) => Promise<void>, id: number, label: string) =>
    <form action={action} style={{ display: "inline" }}><input type="hidden" name="id" value={id} /><button>{label}</button></form>;
  return (<>
    <header className="bar"><h1>Admin lab</h1><form action={A.logout}><button>Keluar</button></form></header>
    <p><a href="/admin/master">Master data</a> | <a href="/akun">Ganti kata sandi</a></p>
    <section className="card">
    <h2>Periode</h2>
    <form action={aturPeriode}><input name="nama" defaultValue={p.nama} required /><label><input type="checkbox" name="buka" defaultChecked={p.buka} /> Pengisian dibuka</label><button>Simpan</button></form>
    </section>
    <section className="card">
    <h2>Tambah pengguna</h2>
    <form action={A.tambahUser}><textarea name="csv" rows={4} cols={60} placeholder="username,nama,mahasiswa|asisten,password (min. 8), satu per baris" /><button>Tambah</button></form>
    </section>
    <section className="card">
    <h2>Plotting (jumlah kelompok per slot)</h2>
    <form action={A.plotting} className="grid">
      {SLOT.map(({ h, s, k }) => <label key={k}>{HARI[h]} {jam(s)} <input name={k} type="number" min={0} style={{ width: "4rem" }}
        defaultValue={sesi.find(x => x.hari === h && x.shift === s)?.kelompok} /></label>)}
      <button>Jalankan plotting</button>
    </form>
    <section><table><tbody>{anggota.map(a => <tr key={a.user_id}><td>Kelompok {a.nomor}</td><td>{HARI[a.hari]} {jam(a.shift)}</td><td>{a.username}</td><td>{a.nama}</td></tr>)}</tbody></table></section>
    <p>Belum tertempatkan: {sisa.map(x => `${x.nama} (${x.username})`).join(", ") || "tidak ada"}</p>
    <form action={A.override}><input name="username" placeholder="NIM" required /><input name="nomor" type="number" placeholder="Ke kelompok" required /><button>Pindahkan</button></form>
    <form action={terbitkan}><button disabled={p.terbit}>{p.terbit ? "Sudah terbit" : "Terbitkan jadwal"}</button></form>
    </section>
    <section className="card">
    <h2>Jadwal piket</h2>
    <form action={A.buatJadwal}><input type="date" name="tanggal" required />{pilih("a")}{pilih("b")}<button>Simpan jadwal</button></form>
    {jadwal.map(j => <div key={j.id}>{j.tgl} {j.nama} ({j.status}) {j.status === "terjadwal" && btn(A.shifting, j.id, "Tandai shifting")}</div>)}
    </section>
    <section className="card">
    <h2>Persetujuan tukar hari</h2>
    {tukar.map(t => <div key={t.id}>{t.pemohon} dan {t.rekan} {btn(A.setujuAdmin, t.id, "Setujui")}{btn(tolakTukar, t.id, "Tolak")}</div>)}
    </section>
    <section className="card">
    <h2>Rekap jam piket</h2>
    <form>Dari <input type="date" name="dari" defaultValue={dari} /> sampai <input type="date" name="sampai" defaultValue={sampai} /><button>Tampilkan</button></form>
    <a href={`/admin/rekap?dari=${dari}&sampai=${sampai}`}>Unduh CSV</a>
    <section><table><tbody>{rekap.map(r => <tr key={r.nama}><td>{r.nama}</td><td>{r.total} jam</td></tr>)}</tbody></table></section>
    </section>
  </>);
}
