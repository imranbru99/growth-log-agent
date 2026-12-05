import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatMeasure, toDateInput } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit entry" };

export default async function AdminEditMeasurePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("book.write.all");
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id } });
  if (!measure) notFound();
  const children = await prisma.child.findMany({ orderBy: { givenName: "asc" } });
  return (
    <>
      <PageIntro kicker="Measure" title="Correct an office entry" lede="Saving rewrites the change for every line in that child's chapter." />
      <MeasureForm
        id={measure.id}
        childId={measure.childId}
        heightCm={formatMeasure(measure.heightCm)}
        weightKg={formatMeasure(measure.weightKg)}
        recordedOn={toDateInput(measure.recordedOn)}
        note={measure.note}
        childOptions={children.map((child) => ({ id: child.id, label: childLabel(child) }))}
        returnTo="/admin/measures"
      />
    </>
  );
}
