import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New note" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <>
      <PageIntro kicker="Journal" title="Write a note" lede="Keep it about the notebook. Do not invent percentiles or growth findings." />
      <PostForm authorName={actor.name} published />
    </>
  );
}
