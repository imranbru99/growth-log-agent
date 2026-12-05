import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <PageIntro kicker={job.status} title={job.type} lede={`Run at ${formatStamp(job.runAt)}. Attempts ${job.attempts}.`} />
      <Flash saved={query.saved} />
      <p>Queued by {job.createdBy?.name || "a removed account"}.</p>
      <h2>Payload</h2>
      <pre className="card">{job.payload}</pre>
      {job.result ? (
        <>
          <h2>Result</h2>
          <p>{job.result}</p>
        </>
      ) : null}
      {job.lastError ? <p className="note-bad">{job.lastError}</p> : null}
    </>
  );
}
