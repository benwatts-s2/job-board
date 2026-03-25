import Link from "next/link";
import { ExternalLink, Briefcase, MapPin } from "lucide-react";
import { Badge } from "./ui/badge";
import { CompanyWithStats } from "@/types";

const FUNDING_COLORS: Record<string, "default" | "secondary" | "outline" | "success" | "warning" | "destructive"> = {
  Seed: "warning",
  "Series A": "default",
  "Series B": "default",
  "Series C": "success",
  "Late Stage": "success",
  Public: "secondary",
};

interface CompanyCardProps {
  company: CompanyWithStats;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const fundingVariant = FUNDING_COLORS[company.fundingStage ?? ""] ?? "secondary";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-200 hover:shadow-sm transition-all">
      <div className="flex items-start gap-4">
        {/* Logo */}
        <div className="flex-shrink-0">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="w-14 h-14 rounded-xl object-contain border border-gray-100"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
              {company.name.charAt(0)}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900">{company.name}</h3>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-600 flex-shrink-0"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>

          <div className="mt-1 flex flex-wrap gap-2 items-center">
            {company.fundingStage && (
              <Badge variant={fundingVariant}>{company.fundingStage}</Badge>
            )}
            {company.hqLocation && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {company.hqLocation}
              </span>
            )}
          </div>

          {company.description && (
            <p className="mt-2 text-sm text-gray-600 line-clamp-2">{company.description}</p>
          )}

          <div className="mt-3 flex items-center justify-between">
            <Link
              href={`/?company=${company.id}`}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              <Briefcase className="h-3.5 w-3.5" />
              {company._count.jobs} open role{company._count.jobs !== 1 ? "s" : ""}
            </Link>
            <a
              href={`https://jobs.ashbyhq.com/${company.ashbySlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Ashby board ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
