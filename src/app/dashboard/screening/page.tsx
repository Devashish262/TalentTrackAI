import { PageHeader } from "@/components/page-header";
import { ScreeningForm } from "./screening-form";

export default function ScreeningPage() {
  return (
    <>
      <PageHeader
        title="AI Screening"
        description="Simulate a conversational screening interview with a candidate."
      />
      <div className="max-w-4xl mx-auto">
        <ScreeningForm />
      </div>
    </>
  );
}
