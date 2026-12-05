import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "When a page fails" };

export default function ServerErrorPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="If a page fails"
        title="The book did not diagnose anything"
        lede="A failed page is a software problem. It is not a statement about a child."
      />
      <p>
        If the desk shows “This page did not open,” use Try again. Your last saved entry is still in the book. Unsaved numbers
        in a form are not stored until you press the button.
      </p>
      <p>
        There is no separate error address for this install. Come back to the home page or the sign-in page and open the book
        again. Share the book with a clinician when you want the numbers read. Height Book still does not diagnose growth
        disorders.
      </p>
      <p>
        <Link className="btn" href="/">
          Home
        </Link>
      </p>
    </div>
  );
}
