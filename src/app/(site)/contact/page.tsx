import { PageIntro, Flash } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const user = await getSessionUser();
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Contact"
        title="Write to the desk"
        lede="Questions about the software go to the install. Questions about a child belong with a clinician. Share the book with a clinician."
      />
      <Flash saved={query.saved} />
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
      <p className="muted">
        Imran Ahmed · me@imrandev.bd · https://github.com/imranbru99
      </p>
    </div>
  );
}
