import { NextResponse } from "next/server";
import { canViewChild, measureWhere } from "@/lib/access";
import { changePhrase, childLabel } from "@/lib/delta";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatDay, formatDelta, formatMeasure } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const child = url.searchParams.get("child") || "";
  const where: Prisma.MeasureWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.book") && !can(user, "book.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else if (!can(user, "book.read.own") && !can(user, "book.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  } else {
    Object.assign(where, measureWhere(user));
  }
  if (child) {
    const row = await prisma.child.findUnique({ where: { id: child } });
    if (!row || !canViewChild(user, row.userId)) return new NextResponse("Unknown child", { status: 404 });
    where.childId = child;
  }
  const rows = await prisma.measure.findMany({
    where,
    include: { child: { include: { user: { select: { name: true, email: true } } } } },
    orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }],
  });
  const csv = toCsv([
    ["recordedOn", "child", "heightCm", "weightKg", "deltaHeight", "deltaWeight", "heightChange", "weightChange", "note", "household", "email"],
    ...rows.map((row) => [
      formatDay(row.recordedOn),
      childLabel(row.child),
      formatMeasure(row.heightCm),
      formatMeasure(row.weightKg),
      formatDelta(row.deltaHeight),
      formatDelta(row.deltaWeight),
      changePhrase(row.deltaHeight, "cm"),
      changePhrase(row.deltaWeight, "kg"),
      row.note,
      row.child.user.name,
      row.child.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="height-book.csv"',
    },
  });
}
