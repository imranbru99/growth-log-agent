import { PageIntro } from "@/components/bits";

export const metadata = { title: "Tape" };

export default function TapePage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Tape"
        title="Write the number the tape showed"
        lede="These are household habits, not a measurement protocol. A clinic has its own method."
      />
      <p>Stand the child without shoes if that is how you measured last time. Use the same wall and, when you can, the same scale.</p>
      <p>
        Record centimeters with at most one decimal, and kilograms the same way. If the tape sits between marks, write the mark
        you actually read. Put shoes, a jumper, or a morning weigh-in in the note so the next page has context.
      </p>
      <p>
        Height Book will not correct the tape. It subtracts the previous entry from this one and says gained or lost. Share the
        book with a clinician if you want the numbers read by someone who examines children.
      </p>
    </div>
  );
}
