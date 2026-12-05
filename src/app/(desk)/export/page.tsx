import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { childWhere } from "@/lib/access";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { childLabel } from "@/lib/delta";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const children = await prisma.child.findMany({ where: childWhere(user), orderBy: { givenName: "asc" } });
  const all = can(user, "export.book") || can(user, "book.read.all");
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Take the book with you"
        lede="The file lists the date, centimeters, kilograms, the numeric change, and the words gained, lost, unchanged, or no earlier entry."
      />
      <p>
        <a className="btn" href="/api/measures/export">
          Download my book
        </a>
      </p>
      <ul>
        {children.map((child) => (
          <li key={child.id}>
            <a href={`/api/measures/export?child=${child.id}`}>{childLabel(child)}</a>
          </li>
        ))}
      </ul>
      {all ? (
        <p>
          <a className="btn btn-ghost" href="/api/measures/export?scope=all">
            Download every household
          </a>
        </p>
      ) : (
        <p className="muted">A household download includes only your children.</p>
      )}
      <p>
        <Link href="/changes">Review gained and lost first</Link>
      </p>
    </>
  );
}
