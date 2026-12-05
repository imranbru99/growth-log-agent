import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const items = [
  ["Children", "A chapter for each child: given name, family name, the name you use at home, and a birth date."],
  ["Measures", "Height in centimeters and weight in kilograms, on a calendar date, with a short note about shoes or clothes."],
  ["Gained or lost", "Each later entry is compared with the previous one for that child. The page says gained, lost, or unchanged."],
  ["GROWTH_DELTA", "A job rewrites stored changes for a child. The deltaEnabled flag can pause that rewrite without erasing the book."],
  ["CSV", "Download the dates, numbers, and change words for your household, or, with permission, for every book."],
  ["Roles", "Admin, staff, and household. Staff cannot edit roles and cannot delete users."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Features"
        title="What the book actually does"
        lede="A short list. Nothing here is a clinical calculator."
      />
      <div className="grid-2">
        {items.map(([title, body]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
