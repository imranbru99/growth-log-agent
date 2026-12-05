import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <>
      <PageIntro kicker={formatStamp(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <p>{message.message}</p>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-ghost" type="submit">
          Remove message
        </button>
      </form>
    </>
  );
}
