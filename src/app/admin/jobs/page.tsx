import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { can } from "@/lib/permissions";
import { enqueueDelta, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, children] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.child.findMany({ orderBy: { givenName: "asc" } }),
  ]);
  return (
    <>
      <PageIntro
        kicker="GROWTH_DELTA"
        title="Rewrite stored changes"
        lede="The only job type compares each entry with the previous one for that child. If deltaEnabled is off, the job skips and leaves stored changes unchanged."
      />
      <Flash saved={query.saved} error={query.error} processed={query.processed} completed={query.completed} failed={query.failed} />
      {can(actor, "jobs.process") ? (
        <>
          <form className="fields" action={enqueueDelta}>
            <label>
              Child
              <select name="childId" defaultValue={children[0]?.id}>
                {children.map((child) => (
                  <option key={child.id} value={child.id}>
                    {childLabel(child)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Or a measure id
              <input name="measureId" placeholder="Leave blank to use the child" />
            </label>
            <button className="btn" type="submit">
              Queue GROWTH_DELTA
            </button>
          </form>
          <form action={processJobs} style={{ margin: "1rem 0" }}>
            <button className="btn btn-ghost" type="submit">
              Process due jobs
            </button>
          </form>
        </>
      ) : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatStamp(job.runAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
