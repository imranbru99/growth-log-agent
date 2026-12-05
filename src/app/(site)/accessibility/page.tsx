import { PageIntro } from "@/components/bits";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Access"
        title="A book you can read aloud"
        lede="Navy text on soft yellow paper, a skip link, and labels on every field."
      />
      <p>
        Pages use real headings and a skip link to the main content. Forms name each field. Gained and lost are words, not
        color alone. A night-paper switch is in the header if the yellow page is too bright.
      </p>
      <p>
        Motion is limited when the browser asks for reduced motion. If a control is hard to use, write to me@imrandev.bd and
        name the page.
      </p>
    </div>
  );
}
