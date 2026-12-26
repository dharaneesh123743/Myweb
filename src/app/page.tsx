import { CaseStudies } from "@/components/CaseStudies";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { ProjectCta } from "@/components/ProjectCta";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { StackStrip } from "@/components/StackStrip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StackStrip />
      <ProjectShowcase heading="h2" />
      <CaseStudies />
      <ProjectCta />
      <Footer />
    </>
  );
}
