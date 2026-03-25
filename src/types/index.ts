export interface JobWithCompany {
  id: string;
  title: string;
  department: string | null;
  location: string | null;
  isRemote: boolean;
  employmentType: string | null;
  applyUrl: string;
  description: string | null;
  postedAt: string | null;
  syncedAt: string;
  isActive: boolean;
  company: {
    id: string;
    name: string;
    ashbySlug: string;
    fundingStage: string | null;
    logoUrl: string | null;
    hqLocation: string | null;
    website: string | null;
  };
}

export interface CompanyWithStats {
  id: string;
  name: string;
  ashbySlug: string;
  website: string | null;
  fundingStage: string | null;
  description: string | null;
  logoUrl: string | null;
  hqLocation: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    jobs: number;
  };
  syncLogs?: Array<{
    syncedAt: string;
    status: string;
    jobsFound: number;
    jobsAdded: number;
    error: string | null;
  }>;
}

export interface JobFilters {
  search?: string;
  location?: string;
  fundingStage?: string;
  employmentType?: string;
  remote?: string;
  company?: string;
  page?: string;
}
