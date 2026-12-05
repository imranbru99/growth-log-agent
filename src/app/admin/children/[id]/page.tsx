import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, yearsSince } from "@/lib/format";
import { deleteChild } from "@/server/book-actions";
import { requireDesk } from "@/server/session";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const child = await prisma.child.findUnique({ where: { id } });
  return { title: child ? childLabel(child) : "Child" };
}

export default async function AdminChildPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const child = await prisma.child.findUnique({
    where: { id },
    include: {
      user: true,
      measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }] },
    },
  });
  if (!child) notFound();
  return (
    <>
      <PageIntro
        kicker={child.user.email}
        title={childLabel(child)}
        lede={`Born ${formatDay(child.bornOn)}. About ${yearsSince(child.bornOn)} years.`}
      />
      <Flash saved={query.saved} error={query.error} />
      {child.note ? <p>{child.note}</p> : null}
      <p>
        <Link className="btn" href={`/admin/measures/new?child=${child.id}`}>
          Write an entry
        </Link>{" "}
        <Link className="btn btn-ghost" href={`/children/${child.id}/edit`}>
          Edit child
        </Link>
      </p>
      <MeasureTable rows={child.measures.map((measure) => ({ ...measure, child }))} base="/admin/measures" />
      <form action={deleteChild} style={{ marginTop: "1.5rem" }}>
        <input type="hidden" name="id" value={child.id} />
        <input type="hidden" name="returnTo" value="/admin/children" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          Remove this child and every entry
        </label>
        <button className="btn btn-ghost" type="submit">
          Remove child
        </button>
      </form>
    </>
  );
}
