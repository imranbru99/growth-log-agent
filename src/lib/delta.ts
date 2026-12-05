import type { ChangeKind } from "@/lib/types";

export function roundTenth(value: number) {
  return Math.round(value * 10) / 10;
}

export function sameDelta(left: number | null, right: number | null) {
  if (left == null || right == null) return left == null && right == null;
  return roundTenth(left) === roundTenth(right);
}

export function changeKind(delta: number | null): ChangeKind {
  if (delta == null) return "first";
  if (delta > 0) return "gained";
  if (delta < 0) return "lost";
  return "same";
}

export function changePhrase(delta: number | null, unit: "cm" | "kg") {
  const kind = changeKind(delta);
  if (kind === "first") return "No earlier entry";
  const amount = Math.abs(delta ?? 0).toFixed(1);
  if (kind === "gained") return `Gained ${amount} ${unit}`;
  if (kind === "lost") return `Lost ${amount} ${unit}`;
  return `Unchanged at 0.0 ${unit}`;
}

export function childLabel(child: { givenName: string; familyName: string; preferredName: string }) {
  const first = child.preferredName.trim() || child.givenName;
  return `${first} ${child.familyName}`.trim();
}

export type ChainRow = { heightCm: number; weightKg: number };

export function chainDeltas(rows: ChainRow[]) {
  return rows.map((row, index) => {
    if (index === 0) return { deltaHeight: null as number | null, deltaWeight: null as number | null };
    const previous = rows[index - 1];
    return {
      deltaHeight: roundTenth(row.heightCm - previous.heightCm),
      deltaWeight: roundTenth(row.weightKg - previous.weightKg),
    };
  });
}
