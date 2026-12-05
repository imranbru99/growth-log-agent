import { PageIntro } from "@/components/bits";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="How it works"
        title="Four lines, then a comparison"
        lede="The book does one subtraction per later entry. It does not interpret the result."
      />
      <ol>
        <li>Add a child with the name you use at home and a birth date.</li>
        <li>Write height in centimeters and weight in kilograms on the day you measured.</li>
        <li>The first entry has no earlier line, so the change stays blank.</li>
        <li>The next date shows gained or lost against that previous entry, for height and for weight separately.</li>
      </ol>
      <p>
        Saving an entry updates the chapter immediately, then queues a GROWTH_DELTA job so the office can replay the same
        arithmetic. If deltaEnabled is off, that job skips and leaves the stored changes untouched.
      </p>
      <p>Share the book with a clinician. Height Book does not calculate clinical percentiles and does not diagnose growth disorders.</p>
    </div>
  );
}
