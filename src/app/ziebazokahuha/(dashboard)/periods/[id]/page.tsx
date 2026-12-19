import { notFound } from "next/navigation";
import { PeriodEditor } from "@/components/admin/period-editor";
import { getPeriodByIdWithDetails } from "@/lib/repositories/admin-repository";

export const dynamic = "force-dynamic";

interface AdminPeriodDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPeriodDetailPage({
  params,
}: AdminPeriodDetailPageProps) {
  const { id } = await params;
  const data = await getPeriodByIdWithDetails(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PeriodEditor
        initialPeriod={data.period}
        initialMpk={data.mpk}
        initialOsis={data.osis}
        initialPrograms={data.programs}
        initialGallery={data.gallery}
      />
    </div>
  );
}
