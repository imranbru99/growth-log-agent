import { PageIntro } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Disclaimer"
        title="Share the book with a clinician."
        lede="Height Book is a household notebook. Read this before you treat a gained or lost line as anything else."
      />
      <Disclaimer />
      <p>
        Home tapes and kitchen scales differ from the equipment in a clinic. Clothes, hair, posture, and the time of day all
        move a number. A smaller weight than last season can be a coat left on the chair. The page still says lost, because
        that is the arithmetic.
      </p>
      <p>
        There is no percentile, no BMI label, no growth-disorder screen, and no suggested action beyond sharing the book with
        a clinician. Height Book does not call anyone and it is not an emergency service.
      </p>
    </div>
  );
}
