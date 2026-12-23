import { getPortfolio, NotSeededError } from "@/lib/portfolio";
import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Playground from "@/components/Playground";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Jarvis from "@/components/Jarvis";
import { withCaseStudy, withExtraProjects } from "@/data/caseStudies";

// Content is read from the database on each request, so re-seeding
// is reflected immediately without a rebuild.
export const dynamic = "force-dynamic";

export default async function Home() {
  let data;
  try {
    data = await getPortfolio();
  } catch (err) {
    if (err instanceof NotSeededError) return <SetupNotice />;
    throw err;
  }
  const { profile, timeline, skillCategories, services, projects } = data;
  const { copy } = profile;

  return (
    <>
      <Intro brand={profile.brand} name={profile.name} />
      <Navbar brand={profile.brand} name={profile.name} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} timeline={timeline} categories={skillCategories} />
        <Services services={services} title={copy.servicesTitle} />
        <Projects projects={projects} title={copy.projectsTitle} />
        <Playground headline={profile.playHeadline} title={copy.playTitle} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
      <Jarvis data={{ ...data, projects: withExtraProjects(projects).map(withCaseStudy) }} />
    </>
  );
}

function SetupNotice() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="max-w-lg border border-line bg-panel p-8">
        <p className="label mb-4">Setup required</p>
        <h1 className="mb-3 text-2xl font-semibold">The database is empty.</h1>
        <p className="text-muted">
          Run <code className="text-accent">npm run db:setup</code> to create the SQLite database and load the
          content from <code className="text-fg">src/data/seed.ts</code>, then refresh.
        </p>
      </div>
    </main>
  );
}
