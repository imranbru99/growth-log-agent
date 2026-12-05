import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Plans"
        title="Keep one kitchen book, or file a shelf of them."
        lede="Prices are for this software install. They are not a clinic fee and they do not buy a diagnosis."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className={plan.highlighted ? "card highlight" : "card"} key={plan.id}>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> <span className="muted">/ {plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .filter(Boolean)
                .map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
