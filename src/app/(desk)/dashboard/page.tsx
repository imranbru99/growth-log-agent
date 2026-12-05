import Link from "next/link";
import { ChangeText, PageIntro } from "@/components/bits";
import { childWhere, measureWhere } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, formatMeasure, yearsSince } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const where = childWhere(user);
  const [children, measures, unread] = await Promise.all([
    prisma.child.findMany({
      where,
      include: { measures: { orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }], take: 1 } },
      orderBy: [{ familyName: "asc" }, { givenName: "asc" }],
    }),
    prisma.measure.count({ where: measureWhere(user) }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  const withChange = children.filter((child) => child.measures[0] && child.measures[0].deltaHeight != null).length;

  return (
    <>
      <PageIntro
        kicker="Dashboard"
        title={`Hello, ${user.name.split(" ")[0]}`}
        lede="The latest line for each child, and the change versus the entry before it. Share the book with a clinician."
      />
      <div className="stats">
        <div className="stat">
          <b>{children.length}</b>Children
        </div>
        <div className="stat">
          <b>{measures}</b>Entries
        </div>
        <div className="stat">
          <b>{withChange}</b>With a previous line
        </div>
        <div className="stat">
          <b>{unread}</b>Unread notices
        </div>
      </div>
      <p>
        <Link className="btn" href="/measures/new">
          Write an entry
        </Link>
      </p>
      <div className="grid-2">
        {children.map((child) => {
          const latest = child.measures[0];
          return (
            <article className="card" key={child.id}>
              <h2>
                <Link href={`/children/${child.id}`}>{childLabel(child)}</Link>
              </h2>
              <p className="muted">About {yearsSince(child.bornOn)} years · born {formatDay(child.bornOn)}</p>
              {latest ? (
                <>
                  <p>
                    {formatDay(latest.recordedOn)} · {formatMeasure(latest.heightCm)} cm · {formatMeasure(latest.weightKg)} kg
                  </p>
                  <p>
                    <ChangeText delta={latest.deltaHeight} unit="cm" />
                    <br />
                    <ChangeText delta={latest.deltaWeight} unit="kg" />
                  </p>
                </>
              ) : (
                <p>No entry yet.</p>
              )}
            </article>
          );
        })}
      </div>
      {!children.length ? <p>Add a child to start the book.</p> : null}
    </>
  );
}
