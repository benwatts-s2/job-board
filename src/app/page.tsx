export const dynamic = "force-dynamic";

import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { JobCard } from "@/components/JobCard";
import { JobFilters } from "@/components/JobFilters";
import { JobFilters as JobFiltersType } from "@/types";
import { Zap, Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { Prisma } from "@prisma/client";

async function getJobs(filters: JobFiltersType) {
  const page = parseInt(filters.page ?? "1", 10);
  const pageSize = 20;

  const where: Prisma.JobWhereInput = {
    isActive: true,
    company: { isActive: true },
  };

  if (filters.search) {
    where.title = { contains: filters.search, mode: "insensitive" };
  }
  if (filters.location) {
    where.location = { contains: filters.location, mode: "insensitive" };
  }
  if (filters.remote === "true") {
    where.isRemote = true;
  }
  if (filters.employmentType) {
    where.employmentType = filters.employmentType;
  }
  if (filters.fundingStage) {
    where.company = {
      ...((where.company as object) ?? {}),
      fundingStage: filters.fundingStage,
      isActive: true,
    };
  }
  if (filters.company) {
    where.companyId = filters.company;
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            ashbySlug: true,
            fundingStage: true,
            logoUrl: true,
            hqLocation: true,
            website: true,
          },
        },
      },
      orderBy: [{ postedAt: "desc" }, { syncedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.job.count({ where }),
  ]);

  return { jobs, total, page, pageSize };
}

async function getCompanies() {
  return prisma.company.findMany({
    where: { isActive: true },
    include: { _count: { select: { jobs: { where: { isActive: true } } } } },
    orderBy: { name: "asc" },
  });
}

interface PageProps {
  searchParams: Promise<JobFiltersType>;
}

export default async function JobBoardPage({ searchParams }: PageProps) {
  const filters = await searchParams;
  const [{ jobs, total, page, pageSize }, companies] = await Promise.all([
    getJobs(filters),
    getCompanies(),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  const buildPageUrl = (p: number) => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.location) params.set("location", filters.location);
    if (filters.fundingStage) params.set("fundingStage", filters.fundingStage);
    if (filters.employmentType) params.set("employmentType", filters.employmentType);
    if (filters.remote) params.set("remote", filters.remote);
    if (filters.company) params.set("company", filters.company);
    params.set("page", String(p));
    return `/?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-lg text-gray-900">FintechJobs</span>
              <span className="hidden sm:block text-xs text-gray-400 mt-0.5">Engineering</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/companies" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
                <Building2 className="h-4 w-4" />
                Companies
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Engineering Jobs at Top FinTechs
          </h1>
          <p className="mt-3 text-gray-500 max-w-xl mx-auto">
            Hand-curated engineering roles at US FinTech companies — sourced directly from Ashby.
          </p>
          <div className="mt-4 flex justify-center gap-6 text-sm text-gray-400">
            <span>{companies.length} companies tracked</span>
            <span>·</span>
            <span>{total} open roles</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8 flex-col lg:flex-row">
          {/* Filters sidebar */}
          <Suspense>
            <JobFilters
              companies={companies.map((c) => ({
                ...c,
                createdAt: c.createdAt.toISOString(),
              }))}
              totalJobs={total}
            />
          </Suspense>

          {/* Job list */}
          <div className="flex-1 min-w-0">
            {jobs.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
                <div className="text-4xl mb-3">🔍</div>
                <h3 className="font-semibold text-gray-900 mb-1">No jobs found</h3>
                <p className="text-sm text-gray-500">
                  Try adjusting your filters or check back after the next sync.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={{
                        ...job,
                        postedAt: job.postedAt?.toISOString() ?? null,
                        syncedAt: job.syncedAt.toISOString(),
                      }}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    {page > 1 && (
                      <Link
                        href={buildPageUrl(page - 1)}
                        className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Link>
                    )}
                    <span className="text-sm text-gray-500">
                      Page {page} of {totalPages}
                    </span>
                    {page < totalPages && (
                      <Link
                        href={buildPageUrl(page + 1)}
                        className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
