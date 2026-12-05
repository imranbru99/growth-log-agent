import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "A household height notebook" };

export default async function HomePage() {
  const [quotes, plans, posts] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 2 }),
  ]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <PageIntro
            kicker="Household notebook"
            title="Write the centimeters and kilograms. Read what changed."
            lede="Height Book is a parent’s notebook for a child’s height and weight. The later entry says gained or lost against the previous line. Share the book with a clinician. It does not calculate percentiles or diagnose growth disorders."
          />
          <p>
            <Link className="btn" href="/register">
              Open a book
            </Link>{" "}
            <Link className="btn btn-ghost" href="/how-it-works">
              See how a page reads
            </Link>
          </p>
        </div>
        <div className="sample-stack" aria-label="Sample book page">
          <article className="slip">
            <p className="kicker">14 Feb 2026 · Lina</p>
            <strong>122.5 cm · 24.6 kg</strong>
            <p className="muted">First entry. No earlier line to compare.</p>
          </article>
          <article className="slip">
            <p className="kicker">22 Aug 2026 · Lina</p>
            <strong>125.1 cm · 25.8 kg</strong>
            <p>
              <span className="change change-gained">Gained 2.6 cm</span>
              <br />
              <span className="change change-gained">Gained 1.2 kg</span>
            </p>
          </article>
        </div>
      </section>
      <section className="grid-3" style={{ margin: "1.5rem 0" }}>
        <article className="card">
          <h2>One child, one chapter</h2>
          <p>Each child has a name, a birth date, and a run of dated entries. The book keeps households apart.</p>
        </article>
        <article className="card">
          <h2>Change, not a chart</h2>
          <p>Gained means the later number is larger. Lost means it is smaller. Unchanged means the two numbers match.</p>
        </article>
        <article className="card">
          <h2>Take it to a visit</h2>
          <p>Export a CSV or read the page aloud. The sentence on every screen is the same: share the book with a clinician.</p>
        </article>
      </section>
      {quotes.length ? (
        <section style={{ margin: "2rem 0" }}>
          <h2>From other kitchen tables</h2>
          <div className="grid-3">
            {quotes.map((quote) => (
              <blockquote className="card" key={quote.id}>
                <p className="quote">{quote.quote}</p>
                <p className="muted">
                  {quote.name}, {quote.role}
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}
      {plans.length ? (
        <section style={{ margin: "2rem 0" }}>
          <h2>Plans</h2>
          <div className="grid-3">
            {plans.map((plan) => (
              <article className={plan.highlighted ? "card highlight" : "card"} key={plan.id}>
                <h3>{plan.name}</h3>
                <p>
                  <strong>{plan.price}</strong> / {plan.period}
                </p>
                <p>{plan.description}</p>
              </article>
            ))}
          </div>
          <p>
            <Link href="/pricing">Compare plans</Link>
          </p>
        </section>
      ) : null}
      {posts.length ? (
        <section style={{ margin: "2rem 0 3rem" }}>
          <h2>Journal</h2>
          <ul>
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                <p className="muted">{post.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
