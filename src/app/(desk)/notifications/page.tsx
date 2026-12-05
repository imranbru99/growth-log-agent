import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageIntro
        kicker="Notices"
        title="When a later entry differs"
        lede="A notice is a reminder to share the book with a clinician. It is not a growth finding."
      />
      <Flash saved={query.saved} />
      {notices.some((notice) => !notice.read) ? (
        <form action={markAllNotifications}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notices.map((notice) => (
        <article className="card" key={notice.id} style={{ marginTop: "0.8rem" }}>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          <p className="muted">{formatStamp(notice.createdAt)} {notice.read ? "· read" : "· unread"}</p>
          {!notice.read ? (
            <form action={markNotification}>
              <input type="hidden" name="id" value={notice.id} />
              <button className="btn" type="submit">
                Mark read
              </button>
            </form>
          ) : null}
        </article>
      ))}
      {!notices.length ? <p>No notices yet. They appear when a new comparison is stored and notices are turned on.</p> : null}
    </>
  );
}
