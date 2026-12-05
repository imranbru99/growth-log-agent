import { Flash, PageIntro } from "@/components/bits";
import { getSetting } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, bookName, deltaFlag] = await Promise.all([
    getSetting("companyName", "Height Book"),
    getSetting("supportEmail", "hello@heightbook.test"),
    getSetting("bookName", "Kitchen book"),
    getSetting("deltaEnabled", "true"),
  ]);
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Name the book and the change flag"
        lede="deltaEnabled controls GROWTH_DELTA. Off means the job records a skip and leaves stored changes unchanged."
      />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveSettings}>
        <label>
          Company name
          <input name="companyName" defaultValue={companyName} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={supportEmail} />
        </label>
        <label>
          Book name
          <input name="bookName" defaultValue={bookName} />
        </label>
        <label className="check">
          <input type="checkbox" name="deltaEnabled" defaultChecked={deltaFlag === "true"} />
          deltaEnabled — rewrite stored changes when GROWTH_DELTA runs
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}
