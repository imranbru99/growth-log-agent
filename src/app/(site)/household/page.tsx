import { PageIntro } from "@/components/bits";

export const metadata = { title: "Household" };

export default function HouseholdPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Household"
        title="Who holds the book"
        lede="A household member keeps the children they add. The office can see every book on this install."
      />
      <p>
        Sign up and you are a household user. You can add children, write measures, export your own CSV, and read the change
        on each later entry. You cannot open another family’s chapter.
      </p>
      <p>
        Staff file books, answer contact messages, publish journal notes, and run GROWTH_DELTA. Staff cannot edit roles and
        cannot delete users. Admins can do both, and they can turn deltaEnabled off when a rewrite should wait.
      </p>
      <p>Birth dates from 1995 through today are accepted so a teen still fits in a household book. The book is still not a growth chart.</p>
    </div>
  );
}
