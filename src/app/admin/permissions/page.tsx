import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <>
      <PageIntro kicker="Permissions" title="What each key allows" lede="users.delete and roles.write are admin-only on a fresh install. Staff do not receive them." />
      {permissions.map((permission) => (
        <article className="card" key={permission.id} style={{ marginBottom: "0.7rem" }}>
          <h2>{permission.name}</h2>
          <p className="muted">{permission.key}</p>
          <p>{permission.description}</p>
          <p>Held by {permission.roles.map((row) => row.role.name).join(", ") || "nobody"}.</p>
        </article>
      ))}
    </>
  );
}
