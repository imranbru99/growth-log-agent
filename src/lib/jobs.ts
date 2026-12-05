import { writeAudit } from "@/lib/audit";
import { chainDeltas, changePhrase, childLabel, sameDelta } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { deltaEnabled } from "@/lib/settings";

export const GROWTH_DELTA = "GROWTH_DELTA";

type DeltaPayload = { childId?: string; measureId?: string };

function parsePayload(payload: string): DeltaPayload {
  try {
    const parsed = JSON.parse(payload) as DeltaPayload;
    return {
      childId: typeof parsed.childId === "string" ? parsed.childId : undefined,
      measureId: typeof parsed.measureId === "string" ? parsed.measureId : undefined,
    };
  } catch {
    return {};
  }
}

export async function commitChildDeltas(childId: string, actorId: string | null) {
  const child = await prisma.child.findUnique({
    where: { id: childId },
    include: { user: { select: { id: true, notifyOnChange: true, email: true } } },
  });
  if (!child) throw new Error("That child is no longer in the book.");

  const rows = await prisma.measure.findMany({
    where: { childId },
    orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }, { id: "asc" }],
  });
  const next = chainDeltas(rows);
  const label = childLabel(child);
  let changed = 0;
  let gainedHeight = 0;
  let lostHeight = 0;
  const notices: Array<{ title: string; body: string }> = [];

  await prisma.$transaction(async (tx) => {
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const deltaHeight = next[index].deltaHeight;
      const deltaWeight = next[index].deltaWeight;
      const wasEmpty = row.deltaHeight == null && row.deltaWeight == null;
      const unchanged = sameDelta(row.deltaHeight, deltaHeight) && sameDelta(row.deltaWeight, deltaWeight);
      if (!unchanged) {
        changed += 1;
        await tx.measure.update({
          where: { id: row.id },
          data: { deltaHeight, deltaWeight },
        });
      }
      if (deltaHeight != null && deltaHeight > 0) gainedHeight += 1;
      if (deltaHeight != null && deltaHeight < 0) lostHeight += 1;
      const meaningful = (deltaHeight != null && deltaHeight !== 0) || (deltaWeight != null && deltaWeight !== 0);
      if (wasEmpty && meaningful && child.user.notifyOnChange) {
        notices.push({
          title: `Change written for ${label}`,
          body: `${label}'s later entry differs from the previous one: ${changePhrase(deltaHeight, "cm")}; ${changePhrase(deltaWeight, "kg")}. Share the book with a clinician. Height Book does not diagnose growth disorders.`,
        });
      }
    }
    if (notices.length) {
      await tx.notification.createMany({
        data: notices.map((notice) => ({ userId: child.user.id, title: notice.title, body: notice.body })),
      });
    }
  });

  await writeAudit(
    actorId,
    "measure.delta",
    "Child",
    child.id,
    `Rewrote changes for ${label}. ${rows.length} entries, ${changed} updated. Gained height on ${gainedHeight}. Lost height on ${lostHeight}.`,
  );

  if (rows.length === 0) return `No entries to compare for ${label}.`;
  return `Rewrote ${rows.length} entries for ${label}. Updated ${changed}. Gained height on ${gainedHeight}. Lost height on ${lostHeight}.`;
}

export async function applyGrowthDelta(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  let childId = parsed.childId;
  if (!childId && parsed.measureId) {
    const measure = await prisma.measure.findUnique({ where: { id: parsed.measureId } });
    if (!measure) throw new Error("That entry is no longer in the book.");
    childId = measure.childId;
  }
  if (!childId) throw new Error("GROWTH_DELTA needs a childId or a measureId.");

  const child = await prisma.child.findUnique({ where: { id: childId } });
  if (!child) throw new Error("That child is no longer in the book.");
  const enabled = await deltaEnabled();
  if (!enabled) {
    const count = await prisma.measure.count({ where: { childId } });
    return `Skipped ${count} entries for ${childLabel(child)} because deltaEnabled is off. Stored changes were left unchanged.`;
  }
  return commitChildDeltas(childId, actorId);
}

async function samePending(payload: DeltaPayload) {
  const pending = await prisma.job.findMany({
    where: { type: GROWTH_DELTA, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    if (payload.childId && !payload.measureId) return parsed.childId === payload.childId && !parsed.measureId;
    if (payload.measureId) return parsed.measureId === payload.measureId;
    return false;
  });
}

export async function enqueueGrowthDelta(createdById: string, payload: DeltaPayload, runAt = new Date()) {
  if (!payload.childId && !payload.measureId) return null;
  if (await samePending(payload)) return null;
  return prisma.job.create({
    data: {
      type: GROWTH_DELTA,
      payload: JSON.stringify(payload),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== GROWTH_DELTA) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyGrowthDelta(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
