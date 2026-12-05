import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { canWriteBook, childWhere } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a measure" };

export default async function NewMeasurePage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  const user = await requireUser();
  if (!canWriteBook(user)) redirect("/forbidden");
  const query = await searchParams;
  const children = await prisma.child.findMany({ where: childWhere(user), orderBy: { givenName: "asc" } });
  return (
    <>
      <PageIntro
        kicker="Measure"
        title="Write height and weight"
        lede="Use centimeters and kilograms. The book will compare this date with the previous entry for the same child."
      />
      {children.length ? (
        <MeasureForm
          childOptions={children.map((child) => ({ id: child.id, label: childLabel(child) }))}
          childId={query.child}
          returnTo="/measures"
        />
      ) : (
        <p>Add a child before you write a measure.</p>
      )}
    </>
  );
}
