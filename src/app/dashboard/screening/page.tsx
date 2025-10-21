import { PageHeader } from "@/components/page-header";
import { InteractiveScreening } from "./interactive-screening";

export default function ScreeningPage() {
  return (
    <>
      <PageHeader
        title="AI Screening Interview"
        description="Conduct an interactive screening interview with a candidate."
      />
      <InteractiveScreening />
    </>
  );
}
