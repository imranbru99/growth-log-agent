import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <>
      <PageIntro kicker="People" title="Add an account" lede="Choose a role. Staff cannot create an admin." />
      <UserForm roles={choices} />
    </>
  );
}
