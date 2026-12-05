import { PageIntro } from "@/components/bits";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <>
      <PageIntro
        kicker="Guide"
        title="How to keep the page honest"
        lede="Write what you measured. Let the book do the subtraction. Share the book with a clinician."
      />
      <ol className="prose">
        <li>Add the child once. Use the name you say at home in the preferred-name field if it differs from the given name.</li>
        <li>On measuring day, enter height in centimeters and weight in kilograms. One decimal is enough.</li>
        <li>Open the entry. If it is the first line, you will see “No earlier entry.”</li>
        <li>On the next date, the same page says gained or lost for height and for weight.</li>
        <li>If you fix a typo, save again. Every later line in that chapter is rewritten from the dates in order.</li>
        <li>Turn notices on in your profile if you want a reminder when a new comparison is stored.</li>
      </ol>
      <p>Do not look for a percentile. This book does not have one, and it does not diagnose growth disorders.</p>
    </>
  );
}
