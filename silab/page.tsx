import { q, user } from "@/lib/db";
import * as A from "../../actions2";
export default async function Page({ searchParams }: { searchParams: Promise<{ cari?: string }> }) {
  await user("admin");
  const cari = (await searchParams).cari ?? "", like = `%${cari}%`;
  const [labs, ruang, users, asisten, tautan] = await Promise.all([
    q("select * from laboratorium where nama ilike $1 or kode ilike $1 order by kode", [like]),
    q("select * from ruangan where nama ilike $1 order by nama", [like]),
    q("select id,username,nama,role from users where role<>'admin' and (nama ilike $1 or username ilike $1) order by nama limit 50", [like]),
    q("select id,nama from users where role='asisten' order by nama"),
    q("select t.*,u.nama,l.kode from laboran_lab t join users u on u.id=t.user_id join laboratorium l on l.id=t.lab_id"),
  ]);
  const semuaLab = await q("select id,kode from laboratorium order by kode");
  const pilihLab = (v?: number) => <select name="lab" defaultValue={v} required>{semuaLab.map(l => <option key={l.id} value={l.id}>{l.kode}</option>)}</select>;
  const hidden = (n: string, v: unknown) => <input type="hidden" name={n} value={String(v)} />;
  return (<>
    <header className="bar"><h1>Master data</h1><a href="/admin">Kembali</a></header>
    <form><input name="cari" defaultValue={cari} placeholder="Cari" /><button>Cari</button></form>
    <section className="card">
    <h2>Laboratorium</h2>
    {[...labs, {}].map((l: any) => <div key={l.id ?? "baru"}>
      <form action={A.simpanLab} style={{ display: "inline" }}>{hidden("id", l.id ?? "")}<input name="kode" defaultValue={l.kode} placeholder="Kode" required /><input name="nama" defaultValue={l.nama} placeholder="Nama" required /><button>{l.id ? "Ubah" : "Tambah"}</button></form>
      {l.id && <form action={A.hapusLab} style={{ display: "inline" }}>{hidden("id", l.id)}<button>Hapus</button></form>}
    </div>)}
    </section>
    <section className="card">
    <h2>Ruangan</h2>
    {[...ruang, {}].map((r: any) => <div key={r.id ?? "baru"}>
      <form action={A.simpanRuang} style={{ display: "inline" }}>{hidden("id", r.id ?? "")}{pilihLab(r.lab_id)}<input name="nama" defaultValue={r.nama} placeholder="Nama ruangan" required /><input name="kapasitas" type="number" min={1} defaultValue={r.kapasitas} placeholder="Kapasitas" required /><button>{r.id ? "Ubah" : "Tambah"}</button></form>
      {r.id && <form action={A.hapusRuang} style={{ display: "inline" }}>{hidden("id", r.id)}<button>Hapus</button></form>}
    </div>)}
    </section>
    <section className="card">
    <h2>Laboran per laboratorium</h2>
    <form action={A.tautkan}><select name="user">{asisten.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}</select>{pilihLab()}<button>Tautkan</button></form>
    {tautan.map(t => <form key={`${t.user_id}-${t.lab_id}`} action={A.lepas}>{t.nama} ({t.kode}){hidden("user", t.user_id)}{hidden("lab", t.lab_id)}<button>Lepas</button></form>)}
    </section>
    <section className="card">
    <h2>Pengguna</h2>
    {users.map(u => <div key={u.id}>
      <form action={A.ubahUser} style={{ display: "inline" }}>{u.username} ({u.role}){hidden("id", u.id)}<input name="nama" defaultValue={u.nama} required /><input name="password" type="password" placeholder="Reset sandi (opsional)" /><button>Ubah</button></form>
      <form action={A.hapusUser} style={{ display: "inline" }}>{hidden("id", u.id)}<button>Hapus</button></form>
    </div>)}
    </section>
  </>);
}
