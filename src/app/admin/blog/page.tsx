import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal desk" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Journal" title="Notes for the public site" lede="Published notes appear on the journal. Drafts stay here." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/blog/new">
          New note
        </Link>
      </p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link> {post.published ? "· published" : "· draft"}
          </li>
        ))}
      </ul>
    </>
  );
}
