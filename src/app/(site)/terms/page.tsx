import { PageIntro } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Terms"
        title="A notebook, not a clinic"
        lede="By using Height Book you agree that the numbers on the page are the numbers you typed."
      />
      <p>
        Height Book is software for a household record. It is not a medical device, not a growth chart, and not an emergency
        service. It does not calculate clinical percentiles and it does not diagnose growth disorders.
      </p>
      <p>
        You are responsible for the tape, the scale, and the decision to share the book with a clinician. Staff may edit books
        on this install. Staff may not edit roles and may not delete accounts.
      </p>
      <p>
        Plans listed on the site describe this software. They are not a promise of clinical review. If the software is wrong
        about a subtraction, correct the entry and run GROWTH_DELTA again. The previous line is the only comparison.
      </p>
    </div>
  );
}
