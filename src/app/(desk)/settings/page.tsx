import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { deltaEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [brand, enabled] = await Promise.all([publicBrand(), deltaEnabled()]);
  return (
    <>
      <PageIntro
        kicker="Preferences"
        title="Password and the change flag"
        lede="Your password stays on this account. The change flag is an install setting."
      />
      <Flash saved={query.saved} />
      <article className="card" style={{ marginBottom: "1rem" }}>
        <h2>{brand.bookName}</h2>
        <p>
          deltaEnabled is <strong>{enabled ? "on" : "off"}</strong>. When it is on, GROWTH_DELTA rewrites stored changes. When
          it is off, the job skips and leaves stored changes unchanged. Saving an entry still writes the comparison so the page
          stays honest.
        </p>
        {user.role !== "USER" ? <p>Admins change the flag under Office, Settings.</p> : <p>Ask an admin if the flag should change.</p>}
      </article>
      <PasswordForm />
    </>
  );
}
