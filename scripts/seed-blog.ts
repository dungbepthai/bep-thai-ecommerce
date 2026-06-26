/**
 * Script nhập 20 bài SEO Fudeer T8 Turbo vào DB
 * Chạy: pnpm tsx scripts/seed-blog.ts
 */
import { drizzle } from "drizzle-orm/mysql2";
import { posts } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { readFileSync } from "fs";
import { join } from "path";

const data = JSON.parse(
  readFileSync(join(process.cwd(), "../blog_posts_data.json"), "utf-8")
) as Array<{
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  isPublished: boolean;
  metaTitle: string;
  metaDescription: string;
  publishedAt: string;
}>;

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL not set");
  }
  const db = drizzle(process.env.DATABASE_URL);

  console.log(`Inserting ${data.length} blog posts...`);

  for (const post of data) {
    // Check if slug already exists
    const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, post.slug)).limit(1);
    if (existing.length > 0) {
      console.log(`  SKIP (exists): ${post.slug}`);
      continue;
    }

    await db.insert(posts).values({
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      thumbnail: null,
      category: post.category,
      isPublished: true,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      publishedAt: new Date(post.publishedAt),
    });
    console.log(`  OK: ${post.title.substring(0, 60)}...`);
  }

  console.log("Done!");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
