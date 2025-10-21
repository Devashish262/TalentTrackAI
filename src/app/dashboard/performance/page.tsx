import { PageHeader } from "@/components/page-header";
import { PerformanceReviewForm } from "./performance-form";

export default function PerformancePage() {
  return (
    <>
      <PageHeader
        title="Performance Review"
        description="Use our AI assistant to help draft comprehensive and unbiased reviews."
      />
      <div className="max-w-4xl mx-auto">
        <PerformanceReviewForm />
      </div>
    </>
  );
}
