import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { measureWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Changes" };

export default async function ChangesPage() {
  const user = await requireUser();
  const rows = await prisma.measure.findMany({
    where: { ...measureWhere(user), deltaHeight: { not: null } },
    include: { child: true },
    orderBy: [{ recordedOn: "desc" }, { createdAt: "desc" }],
  });
  const gained = rows.filter((row) => (row.deltaHeight ?? 0) > 0 || (row.deltaWeight ?? 0) > 0).length;
  const lost = rows.filter((row) => (row.deltaHeight ?? 0) < 0 || (row.deltaWeight ?? 0) < 0).length;
  return (
    <>
      <PageIntro
        kicker="Changes"
        title="Gained or lost since the previous entry"
        lede="Only lines that have an earlier entry appear here. Gained means larger. Lost means smaller. Neither word is a diagnosis. Share the book with a clinician."
      />
      <div className="stats">
        <div className="stat">
          <b>{rows.length}</b>Compared lines
        </div>
        <div className="stat">
          <b>{gained}</b>With a gain
        </div>
        <div className="stat">
          <b>{lost}</b>With a loss
        </div>
        <div className="stat">
          <b>{rows.length - gained - lost + rows.filter((row) => ((row.deltaHeight ?? 0) > 0 || (row.deltaWeight ?? 0) > 0) && ((row.deltaHeight ?? 0) < 0 || (row.deltaWeight ?? 0) < 0)).length}</b>
          Mixed or still
        </div>
      </div>
      <p className="muted">
        A line can gain height and lose weight at the same time. Both phrases stay on the page.{" "}
        <Link href="/book">Read the whole book</Link>
      </p>
      <MeasureTable rows={rows} base="/measures" />
    </>
  );
}
