import { AllSkills } from "./AllSkills";
import { FlowingSkills } from "./FlowingSkills";
import { RibbonCanvas } from "./RibbonCanvas";

export function StackStrip() {
  return (
    <section aria-labelledby="stack-title" className="border-y border-line bg-ink-2 py-16">
      <h2 id="stack-title" className="label mb-4 text-center">The stack I build with</h2>
      <div className="relative mb-8">
        <RibbonCanvas className="absolute inset-0 h-full w-full" />
        <div className="relative">
          <FlowingSkills />
        </div>
      </div>
      <AllSkills />
    </section>
  );
}
