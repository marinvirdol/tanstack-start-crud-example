import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";

const fetchPost = createServerFn()
  .inputValidator((id) => {
    const postId = Number(id);
    if (Number.isNaN(postId)) {
      throw new Error("Invalid post id");
    }
    return { postId };
  })
  .handler(async ({ data }) => {
    const post = await db
      .select()
      .from(posts)
      .where(eq(posts.id, data.postId))
      .limit(1);

    return post[0];
  });

export const Route = createFileRoute("/posts/$id")({
  component: RouteComponent,
  loader: async ({ params: { id } }) => {
    const post = await fetchPost({ data: id });

    if (!post) {
      throw notFound();
    }

    return post;
  },
});

function RouteComponent() {
  const post = Route.useLoaderData();
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">{post.title}</h1>
      </header>

      <p className="whitespace-pre-line text-base text-slate-800">
        {post.content}
      </p>
    </article>
  );
}
