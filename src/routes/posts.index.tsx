import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import { useId, useState } from "react";
import { z } from "zod";
import { db } from "@/db/index";
import { posts } from "@/db/schema";

const CreatePostSchema = z.object({
  title: z.string().min(1, "Title is required").max(3, "Max 3 chars"),
  content: z.string().min(1, "Content is required").max(5, "Max 5 chars"),
});

const listPostsServerFn = createServerFn().handler(async () => {
  const result = await db.select().from(posts);
  return result;
});

const createPostServerFn = createServerFn()
  .inputValidator(CreatePostSchema)
  .handler(async ({ data }) => {
    console.log("handler: ", data);
  });

export const Route = createFileRoute("/posts/")({
  component: RouteComponent,
  loader: () => listPostsServerFn(),
});

function RouteComponent() {
  const router = useRouter();
  const createPostFn = useServerFn(createPostServerFn);
  const posts = Route.useLoaderData();
  const titleId = useId();
  const contentId = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    console.log("handle submit:", { title, content });
    try {
      await createPostFn({ data: { title, content } });
      setErrors({});
      e.currentTarget.reset();
      router.invalidate();
    } catch (error) {
      if (error && typeof error === "object" && "message" in error) {
        try {
          const issues = JSON.parse(error.message as string);
          if (Array.isArray(issues)) {
            const fieldErrors: Record<string, string> = {};
            for (const issue of issues) {
              if (issue.path?.[0]) {
                fieldErrors[issue.path[0]] = issue.message;
              }
            }
            setErrors(fieldErrors);
          } else {
            setErrors({ _form: "Failed to create post. Please try again." });
          }
        } catch {
          setErrors({ _form: "Failed to create post. Please try again." });
        }
      } else {
        setErrors({ _form: "Failed to create post. Please try again." });
      }
    }
  };

  return (
    <div className="space-y-6">
      <section>
        <h2>Create New Post</h2>
        {errors._form && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {errors._form}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor={titleId} className="block text-sm font-medium">
              Title
            </label>
            <input
              type="text"
              id={titleId}
              name="title"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>
          <div>
            <label htmlFor={contentId} className="block text-sm font-medium">
              Content
            </label>
            <textarea
              id={contentId}
              name="content"
              required
              rows={4}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">{errors.content}</p>
            )}
          </div>
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Create Post
          </button>
        </form>
      </section>

      <section>
        <h1>Posts</h1>
        {posts?.length === 0 && <p>No posts yet.</p>}
        {posts?.length > 0 && (
          <ul className="space-y-2">
            {posts.map((post) => (
              <li key={post.id}>
                <Link to="/posts/$id" params={{ id: post.id.toString() }}>
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
