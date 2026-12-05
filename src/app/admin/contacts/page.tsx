import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Messages" title="Mail from the contact form" />
      <Flash saved={query.saved} />
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
            <span className="muted">
              {" "}
              · {message.name} · {formatStamp(message.createdAt)}
            </span>
          </li>
        ))}
      </ul>
      {!messages.length ? <p>No messages yet.</p> : null}
    </>
  );
}
