import "./globals.css";
export const metadata = { title: "SIMLAB Metalurgi" };
export const viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>
    <div className="top">SIMLAB Metalurgi<small>Universitas Sultan Ageng Tirtayasa</small></div>
    <main>{children}</main>
  </body></html>;
}
