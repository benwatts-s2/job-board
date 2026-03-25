"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Button } from "./ui/button";
import { FUNDING_STAGES } from "@/lib/utils";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CompanyWithStats } from "@/types";

interface JobFiltersProps {
  companies: CompanyWithStats[];
  totalJobs: number;
}

export function JobFilters({ companies, totalJobs }: JobFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const createQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
          if (key !== "page") params.delete("page");
        }
      });
      return params.toString();
    },
    [searchParams]
  );

  const updateFilter = (key: string, value: string | null) => {
    startTransition(() => {
      router.push(`${pathname}?${createQueryString({ [key]: value, page: null })}`);
    });
  };

  const clearFilters = () => {
    startTransition(() => {
      router.push(pathname);
    });
  };

  const hasFilters =
    searchParams.has("search") ||
    searchParams.has("location") ||
    searchParams.has("fundingStage") ||
    searchParams.has("employmentType") ||
    searchParams.has("remote") ||
    searchParams.has("company");

  return (
    <aside className="w-full lg:w-72 flex-shrink-0">
      <div className="bg-white border border-gray-200 rounded-xl p-5 sticky top-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </h2>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              Clear all
            </button>
          )}
        </div>

        <p className="text-xs text-gray-400 mb-4">
          {totalJobs.toLocaleString()} job{totalJobs !== 1 ? "s" : ""} found
        </p>

        <div className="space-y-4">
          {/* Search */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Job title..."
                defaultValue={searchParams.get("search") ?? ""}
                className="pl-9"
                onChange={(e) => {
                  const val = e.target.value;
                  clearTimeout((window as typeof window & { _searchTimeout?: number })._searchTimeout);
                  (window as typeof window & { _searchTimeout?: number })._searchTimeout = window.setTimeout(() => {
                    updateFilter("search", val);
                  }, 400);
                }}
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">Location</label>
            <Input
              placeholder="City or state..."
              defaultValue={searchParams.get("location") ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                clearTimeout((window as typeof window & { _locationTimeout?: number })._locationTimeout);
                (window as typeof window & { _locationTimeout?: number })._locationTimeout = window.setTimeout(() => {
                  updateFilter("location", val);
                }, 400);
              }}
            />
          </div>

          {/* Remote */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={searchParams.get("remote") === "true"}
                onChange={(e) => updateFilter("remote", e.target.checked ? "true" : null)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Remote only</span>
            </label>
          </div>

          {/* Funding Stage */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">Funding Stage</label>
            <Select
              value={searchParams.get("fundingStage") ?? ""}
              onChange={(e) => updateFilter("fundingStage", e.target.value || null)}
            >
              <option value="">All stages</option>
              {FUNDING_STAGES.map((stage) => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </Select>
          </div>

          {/* Employment Type */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">Job Type</label>
            <Select
              value={searchParams.get("employmentType") ?? ""}
              onChange={(e) => updateFilter("employmentType", e.target.value || null)}
            >
              <option value="">All types</option>
              <option value="FullTime">Full-time</option>
              <option value="PartTime">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Intern">Internship</option>
            </Select>
          </div>

          {/* Company */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">Company</label>
            <Select
              value={searchParams.get("company") ?? ""}
              onChange={(e) => updateFilter("company", e.target.value || null)}
            >
              <option value="">All companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {isPending && (
          <p className="mt-4 text-xs text-blue-500 animate-pulse">Updating...</p>
        )}
      </div>
    </aside>
  );
}
