import { anyUser } from "@/lib/db";
import { gantiPassword } from "../actions2";
export default async function Page({ searchParams }: { searchParams: Promise<{ hasil?: string }> }) {
  const u = await anyUser();
  const { hasil } = await searchParams;
  return (<>
    <h1>Ganti kata sandi</h1><a href={"/" + u.role}>Kembali</a>
    {hasil && <p role="status">{hasil === "ok" ? "Kata sandi diganti." : "Gagal: cek kata sandi lama, yang baru minimal 8 karakter."}</p>}
    <form action={gantiPassword}>
      <input type="password" name="lama" placeholder="Kata sandi lama" required />
      <input type="password" name="baru" placeholder="Kata sandi baru" minLength={8} required /><button>Simpan</button>
    </form>
  </>);
}
