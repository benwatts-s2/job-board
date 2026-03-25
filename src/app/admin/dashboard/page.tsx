"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw, Plus, Trash2, CheckCircle2, XCircle, Clock, ExternalLink, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface SyncLog {
  syncedAt: string;
  status: string;
  jobsFound: number;
  jobsAdded: number;
  error: string | null;
}

interface Company {
  id: string;
  name: string;
  ashbySlug: string;
  website: string | null;
  fundingStage: string | null;
  hqLocation: string | null;
  isActive: boolean;
  createdAt: string;
  _count: { jobs: number };
  syncLogs: SyncLog[];
}

interface SyncResult {
  companyId: string;
  companyName: string;
  jobsFound: number;
  jobsAdded: number;
  jobsDeactivated: number;
  status: "success" | "error";
  error?: string;
}

export default function DashboardPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null); // companyId or "all"
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchCompanies = useCallback(async () => {
    const res = await fetch("/api/admin/companies");
    const data = await res.json();
    setCompanies(data.companies ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleSync = async (companyId?: string) => {
    const key = companyId ?? "all";
    setSyncing(key);
    setSyncResults([]);

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(companyId ? { companyId } : {}),
      });
      const data = await res.json();
      setSyncResults(data.results ?? []);
      await fetchCompanies();
    } finally {
      setSyncing(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}? This will also remove all their jobs.`)) return;
    setDeleting(id);
    try {
      await fetch(`/api/admin/companies/${id}`, { method: "DELETE" });
      setCompanies((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {companies.length} companies · {companies.reduce((acc, c) => acc + c._count.jobs, 0)} active jobs
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSync()}
            loading={syncing === "all"}
          >
            <RefreshCw className="h-4 w-4" />
            Sync All
          </Button>
          <Link href="/admin/companies/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </Link>
        </div>
      </div>

      {/* Sync results */}
      {syncResults.length > 0 && (
        <div className="mb-6 space-y-2">
          {syncResults.map((r) => (
            <div
              key={r.companyId}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                r.status === "success"
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {r.status === "success" ? (
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 flex-shrink-0" />
              )}
              <span>
                <strong>{r.companyName}</strong>:{" "}
                {r.status === "success"
                  ? `Found ${r.jobsFound} jobs, added ${r.jobsAdded}, deactivated ${r.jobsDeactivated}`
                  : r.error}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Companies table */}
      {companies.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">🏢</div>
          <h3 className="font-semibold text-gray-900 mb-1">No companies yet</h3>
          <p className="text-sm text-gray-500 mb-4">Add your first company to start tracking jobs.</p>
          <Link href="/admin/companies/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-5 py-3 font-medium text-gray-600">Company</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Funding</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Jobs</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Last Sync</th>
                <th className="text-right px-5 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map((company) => {
                const lastSync = company.syncLogs[0];
                return (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-gray-900">{company.name}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <a
                          href={`https://jobs.ashbyhq.com/${company.ashbySlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-blue-600 flex items-center gap-0.5"
                        >
                          {company.ashbySlug}
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                        {company.hqLocation && <span>· {company.hqLocation}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {company.fundingStage ? (
                        <Badge variant="secondary">{company.fundingStage}</Badge>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-medium">
                      {company._count.jobs}
                    </td>
                    <td className="px-5 py-3.5">
                      {lastSync ? (
                        <div className="flex items-center gap-1.5">
                          {lastSync.status === "success" ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-red-500" />
                          )}
                          <span className="text-gray-500 text-xs">{formatDate(lastSync.syncedAt)}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                          <Clock className="h-3.5 w-3.5" />
                          Never
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSync(company.id)}
                          loading={syncing === company.id}
                          title="Sync this company"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                        <Link href={`/admin/companies/${company.id}/edit`}>
                          <Button variant="ghost" size="sm" title="Edit">
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(company.id, company.name)}
                          loading={deleting === company.id}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
