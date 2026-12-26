import Link from "next/link";
import { CopyEmail } from "./CopyEmail";

export function ProjectCta() {
  return (
    <div className="wrap pt-16">
      <div className="flex flex-col gap-6 border-y border-line py-10 md:flex-row md:items-center md:justify-between">
        <h2 className="display text-2xl sm:text-3xl">Pick the task you hate most.</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link className="btn bg-lime text-ink" href="/contact#start">Start a project ↗</Link>
          <CopyEmail />
        </div>
      </div>
    </div>
  );
}
