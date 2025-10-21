import { PageHeader } from "@/components/page-header";
import { RecruitmentDataTable } from "./data-table";

export default function RecruitmentPage() {
  return (
    <>
      <PageHeader
        title="Recruitment"
        description="Use the AI Resume Parser to rank candidates for a job opening."
      />
      <RecruitmentDataTable />
    </>
  );
}
