import type { Metadata } from "next";
import { ProjectShowcase } from "@/components/ProjectShowcase";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ProjectShowcase />;
}
