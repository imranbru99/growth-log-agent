import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { childWhere, measureWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Measures" };

export default async function MeasuresPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; child?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const children = await prisma.child.findMany({ where: childWhere(user), orderBy: { givenName: "asc" } });
  const childId = children.some((child) => child.id === query.child) ? query.child : "";
  const rows = await prisma.measure.findMany({
    where: { ...measureWhere(user), ...(childId ? { childId } : {}) },
    include: { child: true },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <PageIntro kicker="Measures" title="Every dated line" lede="Height in centimeters, weight in kilograms, and the change versus the previous entry for that child." />
      <Flash saved={query.saved} error={query.error} />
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
        <Link className="btn btn-ghost" href="/measures/new">
          Add a measure
        </Link>
      </form>
      <MeasureTable rows={rows} base="/measures" />
    </>
  );
}
