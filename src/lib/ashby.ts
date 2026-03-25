export interface AshbyJob {
  id: string;
  title: string;
  department?: { name: string } | null;
  location?: string | null;
  isRemote?: boolean;
  employmentType?: string | null;
  jobUrl?: string | null;
  applyUrl?: string | null;
  publishedAt?: string | null;
  descriptionPlain?: string | null;
  descriptionHtml?: string | null;
  // Ashby also returns locationRequirement: "remote" | "hybrid" | "onSite" etc
  locationRequirement?: string | null;
  secondaryLocations?: Array<{ location: string }>;
}

interface AshbyResponse {
  jobs: AshbyJob[];
  jobBoard?: {
    name?: string;
  };
}

const ENGINEERING_KEYWORDS = [
  "engineer",
  "engineering",
  "developer",
  "software",
  "backend",
  "frontend",
  "fullstack",
  "full-stack",
  "full stack",
  "infrastructure",
  "devops",
  "platform",
  "sre",
  "data engineer",
  "ml engineer",
  "machine learning",
  "mobile",
  "ios",
  "android",
  "qa engineer",
  "quality engineer",
  "security engineer",
  "embedded",
  "firmware",
  "cloud",
  "architect",
  "technical lead",
  "tech lead",
];

const US_INDICATORS = [
  "united states",
  " us",
  "usa",
  ", ca",
  ", ny",
  ", tx",
  ", wa",
  ", ma",
  ", co",
  ", il",
  ", ga",
  ", fl",
  ", nc",
  ", oh",
  ", mi",
  ", az",
  ", nj",
  ", va",
  ", or",
  ", mn",
  ", tn",
  ", mo",
  ", md",
  ", pa",
  "new york",
  "san francisco",
  "los angeles",
  "seattle",
  "chicago",
  "boston",
  "austin",
  "denver",
  "atlanta",
  "miami",
  "san jose",
  "remote",
];

export function isEngineeringRole(title: string, department?: string | null): boolean {
  const text = `${title} ${department ?? ""}`.toLowerCase();
  return ENGINEERING_KEYWORDS.some((kw) => text.includes(kw));
}

export function isUSLocation(
  location?: string | null,
  isRemote?: boolean,
  locationRequirement?: string | null
): boolean {
  if (isRemote) return true;
  if (locationRequirement === "remote") return true;

  if (!location) return false;

  const loc = location.toLowerCase();
  return US_INDICATORS.some((indicator) => loc.includes(indicator));
}

export async function fetchAshbyJobs(slug: string): Promise<AshbyJob[]> {
  // Ashby public API - used by their embeddable job board widget
  const url = `https://api.ashbyhq.com/posting-public/apiKey/${slug}/job-board`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      // Try alternative endpoint format
      const altUrl = `https://api.ashbyhq.com/posting-public/apiKey`;
      const altRes = await fetch(altUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: slug }),
        next: { revalidate: 0 },
      });

      if (!altRes.ok) {
        throw new Error(`Ashby API error: ${res.status} for slug "${slug}"`);
      }

      const altData: AshbyResponse = await altRes.json();
      return altData.jobs ?? [];
    }

    const data: AshbyResponse = await res.json();
    return data.jobs ?? [];
  } catch (error) {
    throw new Error(
      `Failed to fetch jobs for ${slug}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

export function filterEngineeringUSJobs(jobs: AshbyJob[]): AshbyJob[] {
  return jobs.filter((job) => {
    const dept = job.department?.name;
    const isEng = isEngineeringRole(job.title, dept);
    const isUS = isUSLocation(job.location, job.isRemote, job.locationRequirement);
    return isEng && isUS;
  });
}
