import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro
        kicker="Media"
        title="Artwork register"
        lede="Names and paths for site marks. This register is not a place for photographs of children."
      />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required placeholder="/marks/ruler.svg" />
        </label>
        <label>
          MIME
          <input name="mime" required placeholder="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add row
        </button>
      </form>
      {assets.map((asset) => (
        <article className="card" key={asset.id} style={{ marginTop: "0.8rem" }}>
          <form className="fields" action={saveMedia}>
            <input type="hidden" name="id" value={asset.id} />
            <label>
              Name
              <input name="name" defaultValue={asset.name} />
            </label>
            <label>
              Path
              <input name="path" defaultValue={asset.path} />
            </label>
            <label>
              MIME
              <input name="mime" defaultValue={asset.mime} />
            </label>
            <label>
              Note
              <input name="note" defaultValue={asset.note} />
            </label>
            <button className="btn" type="submit">
              Save
            </button>
          </form>
          <form action={deleteMedia}>
            <input type="hidden" name="id" value={asset.id} />
            <button className="btn btn-ghost" type="submit">
              Remove
            </button>
          </form>
        </article>
      ))}
    </>
  );
}
