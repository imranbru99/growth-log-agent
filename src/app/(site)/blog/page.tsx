import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="Journal" title="Notes from the desk" lede="Short essays about keeping a height book. They are not care instructions." />
      <div className="grid-2">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
      </div>
      {!posts.length ? <p>No notes are published yet.</p> : null}
    </div>
  );
}
