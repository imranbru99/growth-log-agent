import Link from "next/link";
import { notFound } from "next/navigation";
import { ChangeText, Flash, PageIntro } from "@/components/bits";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, formatMeasure } from "@/lib/format";
import { deleteMeasure } from "@/server/book-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Entry" };

export default async function AdminMeasurePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const measure = await prisma.measure.findUnique({
    where: { id },
    include: { child: { include: { user: true } }, recordedBy: true },
  });
  if (!measure) notFound();
  return (
    <>
      <PageIntro kicker={formatDay(measure.recordedOn)} title={childLabel(measure.child)} lede={measure.child.user.email} />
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
        <p>Share the book with a clinician.</p>
      </aside>
      {measure.note ? <p>{measure.note}</p> : null}
      <p className="muted">Written by {measure.recordedBy?.name || "a removed account"}.</p>
      <p>
        <Link className="btn" href={`/admin/measures/${measure.id}/edit`}>
          Edit entry
        </Link>
      </p>
      <form action={deleteMeasure}>
        <input type="hidden" name="id" value={measure.id} />
        <input type="hidden" name="returnTo" value="/admin/measures" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          Remove this entry
        </label>
        <button className="btn btn-ghost" type="submit">
          Remove entry
        </button>
      </form>
    </>
  );
}
