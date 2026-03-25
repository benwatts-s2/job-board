export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { CompanyForm } from "@/components/CompanyForm";
import { prisma } from "@/lib/prisma";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCompanyPage({ params }: PageProps) {
  const { id } = await params;
  const company = await prisma.company.findUnique({ where: { id } });

  if (!company) notFound();

  return (
    <div className="p-8 max-w-3xl">
      <Link
        href="/admin/dashboard"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit {company.name}</h1>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <CompanyForm
          initialData={{
            ...company,
            website: company.website,
            fundingStage: company.fundingStage,
            description: company.description,
            logoUrl: company.logoUrl,
            hqLocation: company.hqLocation,
          }}
        />
      </div>
    </div>
  );
}
