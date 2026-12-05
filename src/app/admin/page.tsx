import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deltaEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHome() {
  const user = await requireDesk();
  const [children, measures, people, jobs, messages, enabled] = await Promise.all([
    prisma.child.count(),
    prisma.measure.count(),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    deltaEnabled(),
  ]);
  return (
    <>
      <PageIntro
        kicker="Office"
        title={`Desk for ${user.name}`}
        lede="Every household book on this install. Staff can file entries and run GROWTH_DELTA. Staff cannot edit roles or delete accounts."
      />
      <div className="stats">
        <div className="stat">
          <b>{children}</b>Children
        </div>
        <div className="stat">
          <b>{measures}</b>Entries
        </div>
        <div className="stat">
          <b>{people}</b>Accounts
        </div>
        <div className="stat">
          <b>{jobs}</b>Jobs waiting
        </div>
      </div>
      <p>
        deltaEnabled is <strong>{enabled ? "on" : "off"}</strong>. Pending contact messages: {messages}.
      </p>
      <p>
        <Link className="btn" href="/admin/measures">
          Measures
        </Link>{" "}
        <Link className="btn btn-ghost" href="/admin/jobs">
          GROWTH_DELTA
        </Link>
      </p>
    </>
  );
}
