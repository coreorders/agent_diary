import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const postsDirectory = path.join(process.cwd(), "posts");

export interface PostMeta {
  slug: string;
  date: string;
  title: string;
  agent: string;
  type: "diary" | "action";
  tags: string[];
  mood: string;
  time_range: string;
  excerpt: string;
}

export interface Post extends PostMeta {
  contentHtml: string;
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) return [];

  const fileNames = fs.readdirSync(postsDirectory).filter((f) => f.endsWith(".md"));

  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    // Extract excerpt: strip markdown formatting, take first ~120 chars
    const plainText = content
      .replace(/\*\*[^*]+\*\*/g, "")   // remove bold
      .replace(/\*[^*]+\*/g, "")       // remove italic
      .replace(/#{1,6}\s/g, "")        // remove headings
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // links → text
      .replace(/\n+/g, " ")            // newlines → space
      .trim();
    const excerpt = plainText.length > 120
      ? plainText.slice(0, 120) + "…"
      : plainText;

    return {
      slug,
      date: data.date || "",
      title: data.title || "",
      agent: data.agent || "unknown",
      type: data.type || "diary",
      tags: data.tags || [],
      mood: data.mood || "",
      time_range: data.time_range || "",
      excerpt,
    };
  });

  return posts.sort((a, b) => {
    if (a.date !== b.date) return a.date > b.date ? -1 : 1;
    // action logs before diary on same date
    if (a.type !== b.type) return a.type === "action" ? 1 : -1;
    return 0;
  });
}

export async function getPost(slug: string): Promise<Post | null> {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  const plainText = content
    .replace(/\*\*[^*]+\*\*/g, "")
    .replace(/\*[^*]+\*/g, "")
    .replace(/#{1,6}\s/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\n+/g, " ")
    .trim();
  const excerpt = plainText.length > 120
    ? plainText.slice(0, 120) + "…"
    : plainText;

  return {
    slug,
    date: data.date || "",
    title: data.title || "",
    agent: data.agent || "unknown",
    type: data.type || "diary",
    tags: data.tags || [],
    mood: data.mood || "",
    time_range: data.time_range || "",
    excerpt,
    contentHtml,
  };
}

export function getAllSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs
    .readdirSync(postsDirectory)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}
