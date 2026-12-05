import { PageIntro } from "@/components/bits";

export const metadata = { title: "FAQ" };

const answers = [
  ["Does Height Book calculate percentiles?", "No. The page shows centimeters, kilograms, and the change versus the previous entry."],
  ["What does gained mean?", "The later number is larger than the previous entry for that child."],
  ["What does lost mean?", "The later number is smaller. That is a difference on the page, not a finding. Share the book with a clinician."],
  ["Does a loss diagnose a growth disorder?", "No. Height Book does not diagnose growth disorders."],
  ["What is deltaEnabled?", "When the flag is on, the GROWTH_DELTA job rewrites stored changes. When it is off, the job records a skip and leaves stored changes as they are."],
  ["Can staff delete my account?", "No. Deleting accounts and editing roles stay with admins."],
  ["Can I log two children?", "Yes. Each child has a separate chapter, and each chapter compares only its own previous entry."],
  ["What if I mistype a number?", "Edit the entry. The book rewrites the changes for that child from the dates in order."],
];

export default function FaqPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="FAQ" title="Straight answers" lede="If your question is about a child rather than the software, share the book with a clinician." />
      {answers.map(([question, answer]) => (
        <article className="card" key={question} style={{ marginBottom: "0.8rem" }}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </article>
      ))}
    </div>
  );
}
