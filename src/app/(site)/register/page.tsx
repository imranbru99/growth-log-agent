import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Open a book" };

export default function RegisterPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Register"
        title="Start a household book"
        lede="You will be a household member. Add a child after you sign in, then write height and weight on a date."
      />
      <RegisterForm />
      <p>
        Already have a book? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
