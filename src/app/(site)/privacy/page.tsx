import { PageIntro } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Privacy"
        title="What stays on this install"
        lede="Height Book keeps household books in a SQLite file on the machine that runs this install."
      />
      <p>
        An account stores a name, email, optional phone and address, a password hash, and a role. A child stores names and a
        birth date. A measure stores centimeters, kilograms, a date, a note, and the change versus the previous entry.
      </p>
      <p>
        Household members see their own children. Staff and admins on this install can open every book, because the office desk
        is built for filing. There is no public directory of children.
      </p>
      <p>
        The media register holds names of site artwork, not photographs of children. Contact messages keep the text you send.
        Audit rows record who changed an account, a role, a setting, or a book entry.
      </p>
      <p>Password resets are done by an admin on this install. The app does not mail a clinic and it does not sell the book.</p>
    </div>
  );
}
