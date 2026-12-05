import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Quotes" title="Lines from other kitchens" lede="Keep quotes about the notebook. Do not claim a clinical result." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveTestimonial}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" placeholder="Parent" />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
      {quotes.map((quote) => (
        <article className="card" key={quote.id} style={{ marginTop: "0.8rem" }}>
          <form className="fields" action={saveTestimonial}>
            <input type="hidden" name="id" value={quote.id} />
            <label>
              Name
              <input name="name" defaultValue={quote.name} />
            </label>
            <label>
              Role
              <input name="role" defaultValue={quote.role} />
            </label>
            <label>
              Quote
              <textarea name="quote" defaultValue={quote.quote} />
            </label>
            <label>
              Sort
              <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
            </label>
            <label className="check">
              <input type="checkbox" name="published" defaultChecked={quote.published} />
              Published
            </label>
            <button className="btn" type="submit">
              Save
            </button>
          </form>
          <form action={deleteTestimonial}>
            <input type="hidden" name="id" value={quote.id} />
            <button className="btn btn-ghost" type="submit">
              Remove
            </button>
          </form>
        </article>
      ))}
    </>
  );
}
