import { login } from "./actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  return (<>
    <h1>Laboratorium Teknik Metalurgi</h1>
    {gagal && <p role="alert">NIM/username atau kata sandi salah.</p>}
    <form action={login}>
      <input name="username" placeholder="NIM / username" required />
      <input name="password" type="password" placeholder="Kata sandi" required />
      <button>Masuk</button>
    </form>
  </>);
}
