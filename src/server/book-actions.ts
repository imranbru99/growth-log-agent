"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditChild, canWriteBook, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { commitChildDeltas, enqueueGrowthDelta } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseChild, parseMeasure, safeBookPath } from "@/lib/validators";
import { requireUser } from "@/server/session";

function touchBook() {
  revalidatePath("/dashboard");
  revalidatePath("/book");
  revalidatePath("/changes");
  revalidatePath("/timeline");
  revalidatePath("/children", "layout");
  revalidatePath("/measures", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/children", "layout");
  revalidatePath("/admin/measures", "layout");
  revalidatePath("/notifications");
}

export async function saveChild(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteBook(actor)) redirect("/forbidden");
  const parsed = parseChild(formData);
  if (!parsed.ok) return parsed;
  const id = String(formData.get("id") || "");
  const returnTo = safeBookPath(formData.get("returnTo"), "/children");

  if (id) {
    const existing = await prisma.child.findUnique({ where: { id } });
    if (!existing) return { error: "That child is no longer in the book." };
    if (!canEditChild(actor, existing.userId)) redirect("/forbidden");
    const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || existing.userId));
    if (!ownerId) return { error: "Choose an active household." };
    await prisma.child.update({
      where: { id },
      data: { ...parsed.data, userId: ownerId },
    });
    await writeAudit(actor.id, "child.update", "Child", id, `Updated ${childLabel({ ...parsed.data })}.`);
    touchBook();
    redirect(`${returnTo}/${id}?saved=1`);
  }

  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || actor.id));
  if (!ownerId) return { error: "Choose an active household." };
  const created = await prisma.child.create({
    data: { ...parsed.data, userId: ownerId },
  });
  await writeAudit(actor.id, "child.create", "Child", created.id, `Added ${childLabel(created)} to the book.`);
  touchBook();
  redirect(`${returnTo}/${created.id}?saved=1`);
}

export async function deleteChild(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = safeBookPath(formData.get("returnTo"), "/children");
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.child.findUnique({ where: { id } });
  if (!existing) redirect(returnTo);
  if (!canEditChild(actor, existing.userId)) redirect("/forbidden");
  await prisma.child.delete({ where: { id } });
  await writeAudit(actor.id, "child.delete", "Child", id, `Removed ${childLabel(existing)} and their entries.`);
  touchBook();
  redirect(`${returnTo}?saved=1`);
}

export async function saveMeasure(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteBook(actor)) redirect("/forbidden");
  const parsed = parseMeasure(formData);
  if (!parsed.ok) return parsed;
  const id = String(formData.get("id") || "");
  const returnTo = safeBookPath(formData.get("returnTo"), "/measures");
  const child = await prisma.child.findUnique({ where: { id: parsed.data.childId } });
  if (!child) return { error: "Choose a child who is still in the book." };
  if (!canEditChild(actor, child.userId)) redirect("/forbidden");
  if (parsed.data.recordedOn.getTime() < child.bornOn.getTime()) {
    return { error: "The entry date cannot be earlier than the child's birth date." };
  }

  let measureId = id;
  let previousChildId = child.id;
  if (id) {
    const existing = await prisma.measure.findUnique({ where: { id }, include: { child: true } });
    if (!existing) return { error: "That entry is no longer in the book." };
    if (!canEditChild(actor, existing.child.userId)) redirect("/forbidden");
    previousChildId = existing.childId;
    await prisma.measure.update({
      where: { id },
      data: {
        childId: child.id,
        heightCm: parsed.data.heightCm,
        weightKg: parsed.data.weightKg,
        recordedOn: parsed.data.recordedOn,
        note: parsed.data.note,
      },
    });
    await writeAudit(actor.id, "measure.update", "Measure", id, `Updated an entry for ${childLabel(child)}.`);
  } else {
    const created = await prisma.measure.create({
      data: {
        childId: child.id,
        recordedById: actor.id,
        heightCm: parsed.data.heightCm,
        weightKg: parsed.data.weightKg,
        recordedOn: parsed.data.recordedOn,
        note: parsed.data.note,
      },
    });
    measureId = created.id;
    await writeAudit(actor.id, "measure.create", "Measure", created.id, `Wrote an entry for ${childLabel(child)}.`);
  }

  await commitChildDeltas(child.id, actor.id);
  if (previousChildId !== child.id) await commitChildDeltas(previousChildId, actor.id);
  await enqueueGrowthDelta(actor.id, { childId: child.id });
  touchBook();
  redirect(`${returnTo}/${measureId}?saved=1`);
}

export async function deleteMeasure(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = safeBookPath(formData.get("returnTo"), "/measures");
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.measure.findUnique({ where: { id }, include: { child: true } });
  if (!existing) redirect(returnTo);
  if (!canEditChild(actor, existing.child.userId)) redirect("/forbidden");
  const childId = existing.childId;
  await prisma.measure.delete({ where: { id } });
  await commitChildDeltas(childId, actor.id);
  await enqueueGrowthDelta(actor.id, { childId });
  await writeAudit(actor.id, "measure.delete", "Measure", id, `Removed an entry for ${childLabel(existing.child)}.`);
  touchBook();
  redirect(`${returnTo}?saved=1`);
}
