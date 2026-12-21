import "./globals.css";
export const metadata = { title: "SILAB Metalurgi" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body><main>{children}</main></body></html>;
}
