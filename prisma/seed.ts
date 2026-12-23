/**
 * Seeds the database from src/data/seed.ts.
 * Run with:  npm run db:seed
 *
 * Content tables (profile, skills, services, projects) are replaced
 * on every run. Contact inquiries are never touched.
 */
import { PrismaClient } from "@prisma/client";
import { seed } from "../src/data/seed";

const prisma = new PrismaClient();
const j = (v: unknown) => JSON.stringify(v);

async function main() {
  const { profile, timeline, skillCategories, services, projects } = seed;

  await prisma.$transaction([
    prisma.timelineItem.deleteMany(),
    prisma.skillCategory.deleteMany(),
    prisma.service.deleteMany(),
    prisma.project.deleteMany(),
    prisma.profile.deleteMany(),
  ]);

  await prisma.profile.create({
    data: {
      id: "main",
      ...profile,
      resumeUrl: profile.resumeUrl ?? null,
      socials: j(profile.socials),
      stats: j(profile.stats),
      copy: j(profile.copy),
    },
  });

  for (const [order, t] of timeline.entries()) {
    await prisma.timelineItem.create({
      data: { order, kind: t.kind, title: t.title, org: t.org, date: t.date, location: t.location ?? null, description: t.description },
    });
  }

  for (const [order, c] of skillCategories.entries()) {
    await prisma.skillCategory.create({
      data: { name: c.name, blurb: c.blurb, order, skills: j(c.skills) },
    });
  }

  for (const [order, s] of services.entries()) {
    await prisma.service.create({
      data: {
        order,
        title: s.title,
        summary: s.summary,
        scope: j(s.scope),
        deliverables: j(s.deliverables),
        stack: j(s.stack),
      },
    });
  }

  for (const [order, p] of projects.entries()) {
    await prisma.project.create({
      data: {
        order,
        slug: p.slug,
        title: p.title,
        category: p.category,
        year: p.year,
        role: p.role,
        summary: p.summary,
        description: p.description,
        image: p.image,
        featured: p.featured ?? true,
        tags: j(p.tags),
        highlights: j(p.highlights),
        stack: j(p.stack),
        links: j(p.links),
      },
    });
  }

  console.log(
    `Seeded: profile, ${timeline.length} timeline items, ${skillCategories.length} skill categories, ${services.length} services, ${projects.length} projects.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
