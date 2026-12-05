import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Add a measure" };

export default async function AdminNewMeasurePage({ searchParams }: { searchParams: Promise<{ child?: string }> }) {
  await requirePermission("book.write.all");
  const query = await searchParams;
  const children = await prisma.child.findMany({ orderBy: { givenName: "asc" } });
  return (
    <>
      <PageIntro kicker="Measure" title="Write an entry for any child" lede="Centimeters, kilograms, and the date. The chapter is rewritten when you save." />
      <MeasureForm
        childOptions={children.map((child) => ({ id: child.id, label: childLabel(child) }))}
        childId={query.child}
        returnTo="/admin/measures"
      />
    </>
  );
}
