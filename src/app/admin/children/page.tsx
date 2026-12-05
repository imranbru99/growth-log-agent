import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All children" };

export default async function AdminChildrenPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  await requireDesk();
  const children = await prisma.child.findMany({
    include: { user: { select: { name: true, email: true } }, _count: { select: { measures: true } } },
    orderBy: [{ familyName: "asc" }, { givenName: "asc" }],
  });
  return (
    <>
      <PageIntro kicker="Children" title="Every chapter" lede="Open a child to read the household and the dated lines." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/children/new">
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
                  <Link href={`/admin/children/${child.id}`}>{childLabel(child)}</Link>
                </td>
                <td>{formatDay(child.bornOn)}</td>
                <td>{child._count.measures}</td>
                <td>
                  {child.user.name}
                  <br />
                  <span className="muted">{child.user.email}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
