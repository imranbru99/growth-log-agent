import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true, children: true } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  const locked = actor.role !== "ADMIN" && person.role.name === "ADMIN";
  return (
    <>
      <PageIntro kicker={person.role.name} title={person.name} lede={`${person.email} · ${person.children.length} children`} />
      <Flash saved={query.saved} error={query.error} />
      {locked ? (
        <p>Staff accounts cannot edit an admin.</p>
      ) : can(actor, "users.write") ? (
        <UserForm
          id={person.id}
          name={person.name}
          email={person.email}
          phone={person.phone}
          address={person.address}
          roleId={person.roleId}
          active={person.active}
          notifyOnChange={person.notifyOnChange}
          roles={choices}
        />
      ) : (
        <p>You can read this account. Editing needs the accounts permission.</p>
      )}
      {can(actor, "users.delete") ? (
        <form action={deleteUser} style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Delete this account and its book
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete accounts.</p>
      )}
    </>
  );
}
