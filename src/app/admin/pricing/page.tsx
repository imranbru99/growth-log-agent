import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans desk" };

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Plans" title="Prices on the public page" lede="One feature per line. Say what the software includes, not what a clinician will conclude." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={savePlan}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required placeholder="$0" />
        </label>
        <label>
          Period
          <input name="period" defaultValue="month" />
        </label>
        <label>
          Description
          <textarea name="description" required />
        </label>
        <label>
          Features
          <textarea name="features" placeholder="One feature per line" />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="highlighted" />
          Highlight
        </label>
        <button className="btn" type="submit">
          Add plan
        </button>
      </form>
      {plans.map((plan) => (
        <article className="card" key={plan.id} style={{ marginTop: "0.8rem" }}>
          <form className="fields" action={savePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <label>
              Name
              <input name="name" defaultValue={plan.name} />
            </label>
            <label>
              Price
              <input name="price" defaultValue={plan.price} />
            </label>
            <label>
              Period
              <input name="period" defaultValue={plan.period} />
            </label>
            <label>
              Description
              <textarea name="description" defaultValue={plan.description} />
            </label>
            <label>
              Features
              <textarea name="features" defaultValue={plan.features} />
            </label>
            <label>
              Sort
              <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
            </label>
            <label className="check">
              <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
              Highlight
            </label>
            <button className="btn" type="submit">
              Save
            </button>
          </form>
          <form action={deletePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <button className="btn btn-ghost" type="submit">
              Remove
            </button>
          </form>
        </article>
      ))}
    </>
  );
}
