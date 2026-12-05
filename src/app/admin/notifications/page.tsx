import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { deleteNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const notices = await prisma.notification.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Change reminders across households" lede="Each notice asks the household to share the book with a clinician." />
      <Flash saved={query.saved} />
      {notices.map((notice) => (
        <article className="card" key={notice.id} style={{ marginBottom: "0.7rem" }}>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          <p className="muted">
            {notice.user.email} · {formatStamp(notice.createdAt)} · {notice.read ? "read" : "unread"}
          </p>
          <form action={deleteNotification}>
            <input type="hidden" name="id" value={notice.id} />
            <button className="btn btn-ghost" type="submit">
              Remove
            </button>
          </form>
        </article>
      ))}
    </>
  );
}
