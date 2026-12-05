import { PageIntro } from "@/components/bits";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="About"
        title="A paper book, kept on a desk."
        lede="Height Book started as the notebook a parent already keeps on the fridge: date, height, weight, and a glance at the last line."
      />
      <p>
        The product stores those four facts and writes the difference. It does not draw a growth curve, it does not assign a
        percentile, and it does not name a condition. If a number worries you, share the book with a clinician.
      </p>
      <p>
        An office can hold many household books on one install. Staff can file entries and run the change job. Only an admin can
        edit roles or delete an account. A household member sees their own children.
      </p>
      <p>
        The software is maintained by Imran Ahmed. Write to me@imrandev.bd or visit https://github.com/imranbru99.
      </p>
    </div>
  );
}
