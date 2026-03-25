import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CompanyCard } from "@/components/CompanyCard";
import { Zap, Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    where: { isActive: true },
    include: {
      _count: { select: { jobs: { where: { isActive: true } } } },
    },
    orderBy: { name: "asc" },
  });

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
              <Link href="/companies" className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                <Building2 className="h-4 w-4" />
                Companies
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Tracked Companies</h1>
          <p className="text-gray-500 mt-1">
            {companies.length} FinTech companies with open engineering roles
          </p>
        </div>

        {companies.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div className="text-4xl mb-3">🏢</div>
            <h3 className="font-semibold text-gray-900 mb-1">No companies yet</h3>
            <p className="text-sm text-gray-500">
              Check back soon — companies will appear here after they're added to the tracker.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={{
                ...company,
                createdAt: company.createdAt.toISOString(),
              }} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
