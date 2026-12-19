import { SectionSkeleton } from "@/components/ui/state-views";

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionSkeleton cards={3} columns={3} />
    </div>
  );
}
