import filings from "@/filings.json";
import CompanyStory from "@/components/company-story";
import type { FilingsFile } from "@/lib/filings";

export default function Page() {
  return <CompanyStory initialData={filings as FilingsFile} />;
}
