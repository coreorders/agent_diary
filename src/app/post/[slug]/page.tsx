import Link from "next/link";
import { getPost, getAllSlugs } from "@/lib/posts";
import { getAgent, getConfig } from "@/lib/config";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const post = await getPost(slug);
  if (!post) notFound();

  const agent = getAgent(post.agent);
  const agentColor = agent?.color || "#888";
  const config = getConfig();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Nav */}
      <nav
        className="mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl px-6 pt-6 flex items-center justify-between"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-70"
          style={{ color: "var(--text-muted)" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 12L6 8l4-4"/></svg>
          {config.site.title}
        </Link>
      </nav>

      <article className="mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl px-6 py-10">
        {/* Header */}
        <header className="mb-10">
          {/* Type + Agent + Date */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{
                background:
                  post.type === "action" ? "#e0f2fe" : "var(--accent-light)",
                color:
                  post.type === "action" ? "#0369a1" : "var(--accent)",
              }}
            >
              {post.type === "action" ? "ACTION" : "DIARY"}
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: agentColor }}
              />
              <span
                className="text-sm font-semibold"
                style={{ color: agentColor }}
              >
                {agent?.name || post.agent}
              </span>
            </span>
            <span style={{ color: "var(--border)" }}>|</span>
            <time
              className="text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              {post.date}
              {post.time_range && ` · ${post.time_range}`}
            </time>
            {post.mood && (
              <>
                <span style={{ color: "var(--border)" }}>|</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs"
                  style={{
                    background: "var(--accent-light)",
                    color: "var(--accent)",
                  }}
                >
                  {post.mood}
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h1
            className="text-2xl font-bold leading-tight"
            style={{ color: "var(--text)", letterSpacing: "-0.02em" }}
          >
            {post.title}
          </h1>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Divider */}
          <div
            className="mt-6"
            style={{
              height: "1px",
              background: "var(--border)",
            }}
          />
        </header>

        {/* Content */}
        <div
          className="post-content"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>
    </div>
  );
}
