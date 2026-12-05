import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { MeasureForm } from "@/components/forms";
import { canEditChild, canViewChild, childWhere } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatMeasure, toDateInput } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit entry" };

export default async function EditMeasurePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const measure = await prisma.measure.findUnique({ where: { id }, include: { child: true } });
  if (!measure || !canViewChild(user, measure.child.userId)) notFound();
  if (!canEditChild(user, measure.child.userId)) redirect("/forbidden");
  const children = await prisma.child.findMany({ where: childWhere(user), orderBy: { givenName: "asc" } });
  return (
    <>
      <PageIntro kicker="Measure" title="Correct an entry" lede="After you save, the chapter is rewritten so every later line compares with its new previous entry." />
      <MeasureForm
        id={measure.id}
        childId={measure.childId}
        heightCm={formatMeasure(measure.heightCm)}
        weightKg={formatMeasure(measure.weightKg)}
        recordedOn={toDateInput(measure.recordedOn)}
        note={measure.note}
        childOptions={children.map((child) => ({ id: child.id, label: childLabel(child) }))}
        returnTo="/measures"
      />
    </>
  );
}
