import Link from "next/link";
import { MapPin, Clock, Wifi, Briefcase, Building2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { JobWithCompany } from "@/types";
import { formatEmploymentType, timeAgo } from "@/lib/utils";

const FUNDING_COLORS: Record<string, string> = {
  Seed: "warning",
  "Series A": "default",
  "Series B": "default",
  "Series C": "success",
  "Late Stage": "success",
  Public: "secondary",
};

interface JobCardProps {
  job: JobWithCompany;
}

export function JobCard({ job }: JobCardProps) {
  const fundingVariant = (FUNDING_COLORS[job.company.fundingStage ?? ""] ?? "secondary") as
    | "default"
    | "secondary"
    | "outline"
    | "success"
    | "warning"
    | "destructive";

  return (
    <Link
      href={job.applyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block group"
    >
      <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all duration-150">
        <div className="flex items-start gap-4">
          {/* Company Logo */}
          <div className="flex-shrink-0">
            {job.company.logoUrl ? (
              <img
                src={job.company.logoUrl}
                alt={job.company.name}
                className="w-12 h-12 rounded-lg object-contain border border-gray-100"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                {job.company.name.charAt(0)}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                  {job.title}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {job.company.name}
                </p>
              </div>
              <div className="flex-shrink-0 text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <Clock className="h-3 w-3" />
                {timeAgo(job.postedAt ?? job.syncedAt)}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {job.location && (
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin className="h-3 w-3" />
                  {job.location}
                </span>
              )}
              {job.isRemote && (
                <span className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                  <Wifi className="h-3 w-3" />
                  Remote
                </span>
              )}
              {job.employmentType && (
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <Briefcase className="h-3 w-3" />
                  {formatEmploymentType(job.employmentType)}
                </span>
              )}
              {job.department && (
                <Badge variant="outline">{job.department}</Badge>
              )}
              {job.company.fundingStage && (
                <Badge variant={fundingVariant}>{job.company.fundingStage}</Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
