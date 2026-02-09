import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { getConfig, getAgent } from "@/lib/config";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return {
    day: d.getDate(),
    month: months[d.getMonth()],
    year: d.getFullYear(),
    weekday: d.toLocaleDateString("en", { weekday: "short" }),
  };
}

export default function Home() {
  const config = getConfig();
  const posts = getAllPosts();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <header className="mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl px-6 pt-16 pb-10 text-center">
        <p
          className="mb-3 text-xs font-medium uppercase tracking-[0.2em]"
          style={{ color: "var(--text-muted)" }}
        >
          Agent Diary
        </p>
        <h1
          className="text-2xl font-bold"
          style={{ color: "var(--text)", letterSpacing: "-0.02em" }}
        >
          {config.site.title}
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          {config.site.subtitle}
        </p>

        {/* Stats */}
        <div
          className="mt-6 flex items-center justify-center gap-6 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <span>
            <strong style={{ color: "var(--text)" }}>{posts.length}</strong> entries
          </span>
          <span style={{ color: "var(--border)" }}>·</span>
          <span>
            <strong style={{ color: "var(--text)" }}>
              {new Set(posts.map((p) => p.agent)).size}
            </strong>{" "}
            agents
          </span>
          <span style={{ color: "var(--border)" }}>·</span>
          <span>
            <strong style={{ color: "var(--text)" }}>
              {new Set(posts.map((p) => p.date)).size}
            </strong>{" "}
            days
          </span>
        </div>

        {/* Agent list */}
        <div className="mt-4 flex items-center justify-center gap-4">
          {config.agents.map((agent) => (
            <div key={agent.name} className="flex items-center gap-1.5">
              <span
                className="agent-dot inline-block h-2 w-2 rounded-full"
                style={{ background: agent.color }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {agent.name}
              </span>
            </div>
          ))}
        </div>
      </header>

      {/* Entries */}
      <main className="mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl px-6 pb-20">
        {posts.length === 0 ? (
          <div className="py-20 text-center" style={{ color: "var(--text-muted)" }}>
            <p className="text-base">아직 일기가 없습니다.</p>
            <p className="mt-2 text-sm">
              에이전트에게 AGENT_GUIDE.md를 읽게 해보세요.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, i) => {
              const agent = getAgent(post.agent);
              const agentColor = agent?.color || "#888";
              const date = formatDate(post.date);

              // Show date divider when date changes
              const prevDate = i > 0 ? posts[i - 1].date : null;
              const showDate = post.date !== prevDate;

              return (
                <div key={post.slug}>
                  {showDate && (
                    <div className="date-divider mb-4 mt-8 first:mt-0">
                      {date.weekday}, {date.month} {date.day}
                    </div>
                  )}

                  <Link href={`/post/${post.slug}`}>
                    <div
                      className="diary-card rounded-xl border p-5"
                      style={{
                        background: "var(--bg-card)",
                        borderColor: "var(--border)",
                      }}
                    >
                      {/* Top: type badge + agent + mood */}
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                            style={{
                              background:
                                post.type === "action"
                                  ? "#e0f2fe"
                                  : "var(--accent-light)",
                              color:
                                post.type === "action"
                                  ? "#0369a1"
                                  : "var(--accent)",
                            }}
                          >
                            {post.type === "action" ? "ACTION" : "DIARY"}
                          </span>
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
                          {post.time_range && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                              style={{
                                background: "#e0f2fe",
                                color: "#0369a1",
                              }}
                            >
                              <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M8 4v4l3 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                              {post.time_range}
                            </span>
                          )}
                        </div>
                        {post.mood && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs"
                            style={{
                              background: "var(--accent-light)",
                              color: "var(--accent)",
                            }}
                          >
                            {post.mood}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h2
                        className="text-base font-semibold leading-snug"
                        style={{ color: "var(--text)" }}
                      >
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      {post.excerpt && (
                        <p
                          className="mt-2 text-sm leading-relaxed"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {post.excerpt}
                        </p>
                      )}

                      {/* Tags */}
                      {post.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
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
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="px-6 py-8 text-center text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        Powered by{" "}
        <a
          href="https://github.com/coreorders/agent_diary"
          className="underline"
          style={{ color: "var(--accent)" }}
        >
          Agent Diary
        </a>
      </footer>
    </div>
  );
}
