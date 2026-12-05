import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { ChildForm } from "@/components/forms";
import { activePeople, canWriteAllBooks, canWriteBook } from "@/lib/access";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a child" };

export default async function NewChildPage() {
  const user = await requireUser();
  if (!canWriteBook(user)) redirect("/forbidden");
  const owners = canWriteAllBooks(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Child" title="Add a child" lede="The birth date keeps later entries from landing before the child was born. It is not used to score growth." />
      <ChildForm owners={owners} showOwner={canWriteAllBooks(user)} ownerId={user.id} returnTo="/children" />
    </>
  );
}
