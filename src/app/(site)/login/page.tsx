import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") ? query.next : "/dashboard";
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="Sign in" title="Open your book" lede="Use the account on this install. A household sees its own children. Staff and admins can open the office." />
      <LoginForm next={next} />
      <div className="card" style={{ marginTop: "1.2rem", maxWidth: "36rem" }}>
        <p className="kicker">This install</p>
        <p>admin@heightbook.test · Admin12345!</p>
        <p>staff@heightbook.test · Staff12345!</p>
        <p>user@heightbook.test · User12345!</p>
      </div>
      <p>
        New household? <Link href="/register">Open a book</Link>
      </p>
    </div>
  );
}
