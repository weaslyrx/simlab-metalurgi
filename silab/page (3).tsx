import { login, loginCepat } from "./actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ gagal?: string; kosong?: string }> }) {
  const { gagal, kosong } = await searchParams;
  return (<div className="card login">
    <h1>Laboratorium Teknik Metalurgi</h1>
    <p>Masuk dengan akun yang diberikan admin lab.</p>
    {gagal && <p role="alert">NIM/username atau kata sandi salah.</p>}
    <form action={login}>
      <input name="username" placeholder="NIM / username" required />
      <input name="password" type="password" placeholder="Kata sandi" required />
      <button>Masuk</button>
    </form>
    {kosong && <p role="alert">Belum ada akun untuk peran itu. Tambahkan dulu lewat admin.</p>}
    {process.env.DEMO_LOGIN === "1" && <form action={loginCepat}>
      <p>Masuk cepat (mode demo)</p>
      <button name="role" value="admin">Admin</button>
      <button name="role" value="asisten">Asisten</button>
      <button name="role" value="mahasiswa">Mahasiswa</button>
    </form>}
  </div>);
}
