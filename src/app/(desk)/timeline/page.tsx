import { PageIntro } from "@/components/bits";
import { MeasureTable } from "@/components/measure-table";
import { measureWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Timeline" };

export default async function TimelinePage() {
  const user = await requireUser();
  const rows = await prisma.measure.findMany({
    where: measureWhere(user),
    include: { child: true },
    orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }],
  });
  return (
    <>
      <PageIntro
        kicker="Timeline"
        title="Dates in order"
        lede="Oldest entry first, so you can see a first line and then the gained or lost line that follows it."
      />
      <MeasureTable rows={rows} base="/measures" />
    </>
  );
}
