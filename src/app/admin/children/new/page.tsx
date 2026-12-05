import { PageIntro } from "@/components/bits";
import { ChildForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Add a child" };

export default async function AdminNewChildPage() {
  const user = await requirePermission("book.write.all");
  const owners = await activePeople();
  return (
    <>
      <PageIntro kicker="Child" title="Add a child to a household" lede="Pick the account that should own the chapter." />
      <ChildForm owners={owners} showOwner ownerId={user.id} returnTo="/admin/children" />
    </>
  );
}
