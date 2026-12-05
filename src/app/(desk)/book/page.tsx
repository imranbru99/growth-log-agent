import Link from "next/link";
import { ChangeText, PageIntro } from "@/components/bits";
import { childWhere } from "@/lib/access";
import { childLabel } from "@/lib/delta";
import { prisma } from "@/lib/db";
import { formatDay, formatMeasure } from "@/lib/format";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "The book" };

export default async function BookPage() {
  const user = await requireUser();
  const brand = await publicBrand();
  const children = await prisma.child.findMany({
    where: childWhere(user),
    include: { measures: { orderBy: [{ recordedOn: "asc" }, { createdAt: "asc" }] } },
    orderBy: [{ familyName: "asc" }, { givenName: "asc" }],
  });
  return (
    <>
      <PageIntro
        kicker={brand.bookName}
        title="The height book"
        lede="Read a chapter the way you would a paper notebook. Each line is a date you wrote. Share the book with a clinician."
      />
      {children.map((child) => (
        <section className="chapter card" key={child.id}>
          <h2>
            <Link href={`/children/${child.id}`}>{childLabel(child)}</Link>
          </h2>
          {child.measures.length ? (
            <ol>
              {child.measures.map((measure) => (
                <li key={measure.id} style={{ marginBottom: "0.8rem" }}>
                  <Link href={`/measures/${measure.id}`}>{formatDay(measure.recordedOn)}</Link>
                  {" · "}
                  {formatMeasure(measure.heightCm)} cm · {formatMeasure(measure.weightKg)} kg
                  <br />
                  <ChangeText delta={measure.deltaHeight} unit="cm" /> · <ChangeText delta={measure.deltaWeight} unit="kg" />
                  {measure.note ? <span className="muted"> · {measure.note}</span> : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">This chapter is still blank.</p>
          )}
        </section>
      ))}
      {!children.length ? <p>The book has no children yet.</p> : null}
    </>
  );
}
