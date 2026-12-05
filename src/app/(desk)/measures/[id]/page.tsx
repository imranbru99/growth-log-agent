import Link from "next/link";
import { notFound } from "next/navigation";
import { ChangeText, Flash, PageIntro } from "@/components/bits";
import { canEditChild, canViewChild } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, formatMeasure } from "@/lib/format";
import { deleteMeasure } from "@/server/book-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Entry" };

export default async function MeasurePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const measure = await prisma.measure.findUnique({ where: { id }, include: { child: { include: { user: true } }, recordedBy: true } });
  if (!measure || !canViewChild(user, measure.child.userId)) notFound();
  return (
    <>
      <PageIntro
        kicker={formatDay(measure.recordedOn)}
        title={childLabel(measure.child)}
        lede="Change versus the previous entry for this child. Share the book with a clinician."
      />
      <Flash saved={query.saved} error={query.error} />
      <aside className="share-call">
        <p>
          <strong>{formatMeasure(measure.heightCm)} cm</strong> · <strong>{formatMeasure(measure.weightKg)} kg</strong>
        </p>
        <p>
          <ChangeText delta={measure.deltaHeight} unit="cm" />
          <br />
          <ChangeText delta={measure.deltaWeight} unit="kg" />
        </p>
        <p>Share the book with a clinician. This difference is not a diagnosis.</p>
      </aside>
      {measure.note ? <p>{measure.note}</p> : null}
      <p className="muted">Written by {measure.recordedBy?.name || "a removed account"}.</p>
      {canEditChild(user, measure.child.userId) ? (
        <>
          <p>
            <Link className="btn" href={`/measures/${measure.id}/edit`}>
              Edit entry
            </Link>
          </p>
          <form action={deleteMeasure}>
            <input type="hidden" name="id" value={measure.id} />
            <input type="hidden" name="returnTo" value="/measures" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              Remove this entry and rewrite the chapter
            </label>
            <button className="btn btn-ghost" type="submit">
              Remove entry
            </button>
          </form>
        </>
      ) : null}
    </>
  );
}
