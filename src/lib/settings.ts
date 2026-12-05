import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function deltaEnabled() {
  return (await getSetting("deltaEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, bookName] = await Promise.all([
    getSetting("companyName", "Height Book"),
    getSetting("supportEmail", "hello@heightbook.test"),
    getSetting("bookName", "Kitchen book"),
  ]);
  return { companyName, supportEmail, bookName };
}
