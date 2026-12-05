import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Note" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker={formatDay(post.publishedAt)} title={post.title} lede={post.excerpt} />
      <p className="muted">{post.authorName}</p>
      {post.content.split("\n\n").map((paragraph, index) => (
        <p key={`${post.id}-${index}`}>{paragraph}</p>
      ))}
    </div>
  );
}
