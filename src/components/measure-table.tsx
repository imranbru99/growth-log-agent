import Link from "next/link";
import { ChangeText } from "@/components/bits";
import { childLabel } from "@/lib/delta";
import { formatDay, formatMeasure } from "@/lib/format";

export type MeasureRow = {
  id: string;
  heightCm: number;
  weightKg: number;
  recordedOn: Date;
  deltaHeight: number | null;
  deltaWeight: number | null;
  note: string;
  child: { givenName: string; familyName: string; preferredName: string };
};

export function MeasureTable({ rows, base }: { rows: MeasureRow[]; base: "/measures" | "/admin/measures" }) {
  if (!rows.length) {
    return <p className="muted">No entries in this view yet. Write a height and a weight when you have both numbers.</p>;
  }
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th>Date</th>
            <th>Child</th>
            <th>Height</th>
            <th>Weight</th>
            <th>Since previous</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatDay(row.recordedOn)}</Link>
              </td>
              <td>{childLabel(row.child)}</td>
              <td>{formatMeasure(row.heightCm)} cm</td>
              <td>{formatMeasure(row.weightKg)} kg</td>
              <td>
                <ChangeText delta={row.deltaHeight} unit="cm" />
                <br />
                <ChangeText delta={row.deltaWeight} unit="kg" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
