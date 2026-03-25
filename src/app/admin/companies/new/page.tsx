import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CompanyForm } from "@/components/CompanyForm";

export default function NewCompanyPage() {
  return (
    <div className="p-8 max-w-3xl">
      <Link
        href="/admin/dashboard"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add Company</h1>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <CompanyForm />
      </div>
    </div>
  );
}
