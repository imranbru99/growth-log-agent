import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { canEditChild, canViewChild } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, yearsSince } from "@/lib/format";
import { deleteChild } from "@/server/book-actions";
import { requireUser } from "@/server/session";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const child = await prisma.child.findUnique({ where: { id } });
  return { title: child ? childLabel(child) : "Child" };
}

export default async function ChildPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const child = await prisma.child.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }] },
    },
  });
  if (!child || !canViewChild(user, child.userId)) notFound();
  const rows = child.measures.map((measure) => ({ ...measure, child }));
  return (
    <>
      <PageIntro
        kicker="Child"
        title={childLabel(child)}
        lede={`Born ${formatDay(child.bornOn)}. About ${yearsSince(child.bornOn)} years. Household: ${child.user.name}.`}
      />
      <Flash saved={query.saved} error={query.error} />
      {child.note ? <p>{child.note}</p> : null}
      <p>
        <Link className="btn" href={`/measures/new?child=${child.id}`}>
          Write an entry
        </Link>{" "}
        {canEditChild(user, child.userId) ? (
          <Link className="btn btn-ghost" href={`/children/${child.id}/edit`}>
            Edit child
          </Link>
        ) : null}
      </p>
      <MeasureTable rows={rows} base="/measures" />
      {canEditChild(user, child.userId) ? (
        <form action={deleteChild} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={child.id} />
          <input type="hidden" name="returnTo" value="/children" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Remove this child and every entry in the chapter
          </label>
          <button className="btn btn-ghost" type="submit">
            Remove child
          </button>
        </form>
      ) : null}
    </>
  );
}
