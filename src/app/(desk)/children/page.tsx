import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { childWhere } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Children" };

export default async function ChildrenPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const children = await prisma.child.findMany({
    where: childWhere(user),
    include: { user: { select: { name: true, email: true } }, _count: { select: { measures: true } } },
    orderBy: [{ familyName: "asc" }, { givenName: "asc" }],
  });
  return (
    <>
      <PageIntro kicker="Children" title="Chapters in the book" lede="Each child keeps their own dates. A later entry never borrows a number from a sibling." />
      <Flash saved={query.saved} error={query.error} />
      <p>
        <Link className="btn" href="/children/new">
          Add a child
        </Link>
      </p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Child</th>
              <th>Born</th>
              <th>Entries</th>
              <th>Household</th>
            </tr>
          </thead>
          <tbody>
            {children.map((child) => (
              <tr key={child.id}>
                <td>
                  <Link href={`/children/${child.id}`}>{childLabel(child)}</Link>
                </td>
                <td>{formatDay(child.bornOn)}</td>
                <td>{child._count.measures}</td>
                <td>{child.user.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
