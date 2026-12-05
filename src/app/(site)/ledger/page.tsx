import { PageIntro } from "@/components/bits";

export const metadata = { title: "What is stored" };

export default function LedgerPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Ledger"
        title="The columns in the book"
        lede="Every measure row is a date plus two numbers, and, when a previous entry exists, two differences."
      />
      <ul>
        <li>Child: given name, family name, preferred name, birth date, note.</li>
        <li>Measure: heightCm, weightKg, recordedOn, deltaHeight, deltaWeight, note.</li>
        <li>Account: name, email, phone, address, role, and whether change notices are on.</li>
        <li>Job: GROWTH_DELTA, with a child or a single entry in the payload.</li>
        <li>Setting: company name, support email, book name, and deltaEnabled.</li>
      </ul>
      <p>
        deltaHeight is this entry’s centimeters minus the previous entry’s centimeters for the same child. deltaWeight is the
        same idea in kilograms. The first entry stores neither, because there is no previous line.
      </p>
      <p>Share the book with a clinician. The ledger is a record of what you wrote, not a clinical file.</p>
    </div>
  );
}
