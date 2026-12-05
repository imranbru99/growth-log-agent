import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { ChildForm } from "@/components/forms";
import { activePeople, canEditChild, canViewChild, canWriteAllBooks } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { toDateInput } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit child" };

export default async function EditChildPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const child = await prisma.child.findUnique({ where: { id } });
  if (!child || !canViewChild(user, child.userId)) notFound();
  if (!canEditChild(user, child.userId)) redirect("/forbidden");
  const owners = canWriteAllBooks(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Child" title={`Edit ${childLabel(child)}`} lede="Names and the birth date. Entries stay attached to this chapter." />
      <ChildForm
        id={child.id}
        givenName={child.givenName}
        familyName={child.familyName}
        preferredName={child.preferredName}
        bornOn={toDateInput(child.bornOn)}
        note={child.note}
        ownerId={child.userId}
        owners={owners}
        showOwner={canWriteAllBooks(user)}
        returnTo="/children"
      />
    </>
  );
}
