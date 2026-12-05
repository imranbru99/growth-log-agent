import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All measures" };

export default async function AdminMeasuresPage({ searchParams }: { searchParams: Promise<{ saved?: string; child?: string }> }) {
  await requireDesk();
  const query = await searchParams;
  const children = await prisma.child.findMany({ orderBy: { givenName: "asc" } });
  const childId = children.some((child) => child.id === query.child) ? query.child : "";
  const rows = await prisma.measure.findMany({
    where: childId ? { childId } : {},
    include: { child: true },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <PageIntro kicker="Measures" title="Every household entry" lede="Filter by child, or open a line to see gained or lost." />
      <Flash saved={query.saved} />
      <form className="filters" method="get">
        <label>
          Child
          <select name="child" defaultValue={childId}>
            <option value="">All children</option>
            {children.map((child) => (
              <option key={child.id} value={child.id}>
                {child.givenName} {child.familyName}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/admin/measures/new">
          Add a measure
        </Link>
      </form>
      <MeasureTable rows={rows} base="/admin/measures" />
    </>
  );
}
