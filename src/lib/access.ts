import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllBooks(user: SessionUser) {
  return can(user, "book.read.all");
}

export function canWriteAllBooks(user: SessionUser) {
  return can(user, "book.write.all");
}

export function canWriteBook(user: SessionUser) {
  return can(user, "book.write.own") || can(user, "book.write.all");
}

export function canReadBook(user: SessionUser) {
  return can(user, "book.read.own") || can(user, "book.read.all");
}

export function childWhere(user: SessionUser): Prisma.ChildWhereInput {
  return seesAllBooks(user) ? {} : { userId: user.id };
}

export function measureWhere(user: SessionUser): Prisma.MeasureWhereInput {
  return seesAllBooks(user) ? {} : { child: { userId: user.id } };
}

export function canEditChild(user: SessionUser, ownerId: string) {
  if (canWriteAllBooks(user)) return true;
  return can(user, "book.write.own") && user.id === ownerId;
}

export function canViewChild(user: SessionUser, ownerId: string) {
  if (seesAllBooks(user)) return true;
  return can(user, "book.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAllBooks(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
