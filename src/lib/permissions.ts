export const PERMISSIONS = [
  {
    key: "book.read.own",
    name: "Read own book",
    description: "View the signed-in household's children and measures.",
  },
  {
    key: "book.write.own",
    name: "Edit own book",
    description: "Add, update, and remove the signed-in household's children and measures.",
  },
  {
    key: "book.read.all",
    name: "Read every book",
    description: "View children and measures for every household on this install.",
  },
  {
    key: "book.write.all",
    name: "Edit every book",
    description: "Add, update, and remove children and measures for any household.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its book. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the GROWTH_DELTA queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due GROWTH_DELTA jobs and enqueue a rewrite.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change book settings, including the deltaEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.book",
    name: "Export every book",
    description: "Download a CSV of every household's measures.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["book.read.own", "book.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
