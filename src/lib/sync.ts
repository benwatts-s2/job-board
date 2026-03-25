import { prisma } from "./prisma";
import { fetchAshbyJobs, filterEngineeringUSJobs } from "./ashby";

export interface SyncResult {
  companyId: string;
  companyName: string;
  jobsFound: number;
  jobsAdded: number;
  jobsDeactivated: number;
  status: "success" | "error";
  error?: string;
}

export async function syncCompany(companyId: string): Promise<SyncResult> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!company) {
    throw new Error(`Company ${companyId} not found`);
  }

  let jobsFound = 0;
  let jobsAdded = 0;
  let jobsDeactivated = 0;

  try {
    const rawJobs = await fetchAshbyJobs(company.ashbySlug);
    const filtered = filterEngineeringUSJobs(rawJobs);
    jobsFound = filtered.length;

    const seenAshbyIds: string[] = [];

    for (const job of filtered) {
      seenAshbyIds.push(job.id);

      const applyUrl = job.applyUrl ?? job.jobUrl ?? `https://jobs.ashbyhq.com/${company.ashbySlug}/${job.id}`;

      const existing = await prisma.job.findUnique({
        where: {
          companyId_ashbyJobId: {
            companyId: company.id,
            ashbyJobId: job.id,
          },
        },
      });

      if (!existing) {
        await prisma.job.create({
          data: {
            companyId: company.id,
            ashbyJobId: job.id,
            title: job.title,
            department: job.department?.name ?? null,
            location: job.location ?? null,
            isRemote: !!(job.isRemote || job.locationRequirement === "remote"),
            employmentType: job.employmentType ?? null,
            applyUrl,
            description: job.descriptionPlain ?? null,
            postedAt: job.publishedAt ? new Date(job.publishedAt) : null,
            syncedAt: new Date(),
            isActive: true,
          },
        });
        jobsAdded++;
      } else {
        // Update existing job
        await prisma.job.update({
          where: { id: existing.id },
          data: {
            title: job.title,
            department: job.department?.name ?? null,
            location: job.location ?? null,
            isRemote: !!(job.isRemote || job.locationRequirement === "remote"),
            employmentType: job.employmentType ?? null,
            applyUrl,
            description: job.descriptionPlain ?? null,
            syncedAt: new Date(),
            isActive: true,
          },
        });
      }
    }

    // Deactivate jobs no longer listed
    const deactivated = await prisma.job.updateMany({
      where: {
        companyId: company.id,
        isActive: true,
        ashbyJobId: { notIn: seenAshbyIds },
      },
      data: { isActive: false },
    });
    jobsDeactivated = deactivated.count;

    await prisma.syncLog.create({
      data: {
        companyId: company.id,
        jobsFound,
        jobsAdded,
        status: "success",
      },
    });

    return {
      companyId: company.id,
      companyName: company.name,
      jobsFound,
      jobsAdded,
      jobsDeactivated,
      status: "success",
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);

    await prisma.syncLog.create({
      data: {
        companyId: company.id,
        jobsFound,
        jobsAdded,
        status: "error",
        error: errMsg,
      },
    });

    return {
      companyId: company.id,
      companyName: company.name,
      jobsFound,
      jobsAdded,
      jobsDeactivated,
      status: "error",
      error: errMsg,
    };
  }
}

export async function syncAllCompanies(): Promise<SyncResult[]> {
  const companies = await prisma.company.findMany({
    where: { isActive: true },
    select: { id: true },
  });

  const results: SyncResult[] = [];
  for (const company of companies) {
    const result = await syncCompany(company.id);
    results.push(result);
  }

  return results;
}
