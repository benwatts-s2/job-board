"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { FUNDING_STAGES } from "@/lib/utils";

interface CompanyFormProps {
  initialData?: {
    id: string;
    name: string;
    ashbySlug: string;
    website: string | null;
    fundingStage: string | null;
    description: string | null;
    logoUrl: string | null;
    hqLocation: string | null;
    isActive: boolean;
  };
}

export function CompanyForm({ initialData }: CompanyFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    ashbySlug: initialData?.ashbySlug ?? "",
    website: initialData?.website ?? "",
    fundingStage: initialData?.fundingStage ?? "",
    description: initialData?.description ?? "",
    logoUrl: initialData?.logoUrl ?? "",
    hqLocation: initialData?.hqLocation ?? "",
    isActive: initialData?.isActive ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const value = e.target.type === "checkbox"
      ? (e.target as HTMLInputElement).checked
      : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = isEdit
        ? `/api/admin/companies/${initialData!.id}`
        : "/api/admin/companies";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Company Name <span className="text-red-500">*</span>
          </label>
          <Input
            value={form.name}
            onChange={set("name")}
            placeholder="Stripe"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Ashby Slug <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              jobs.ashbyhq.com/
            </span>
            <Input
              value={form.ashbySlug}
              onChange={set("ashbySlug")}
              placeholder="stripe"
              required
              className="pl-36"
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            The slug from the company's Ashby job board URL
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Funding Stage
          </label>
          <Select value={form.fundingStage} onChange={set("fundingStage")}>
            <option value="">Select stage...</option>
            {FUNDING_STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            HQ Location
          </label>
          <Input
            value={form.hqLocation}
            onChange={set("hqLocation")}
            placeholder="San Francisco, CA"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Website
          </label>
          <Input
            value={form.website}
            onChange={set("website")}
            placeholder="https://stripe.com"
            type="url"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Logo URL
          </label>
          <Input
            value={form.logoUrl}
            onChange={set("logoUrl")}
            placeholder="https://..."
            type="url"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Description
        </label>
        <Textarea
          value={form.description}
          onChange={set("description")}
          placeholder="Short description of what this company does..."
          rows={3}
        />
      </div>

      {isEdit && (
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={set("isActive")}
              className="rounded border-gray-300 text-blue-600"
            />
            <span className="text-sm text-gray-700">Active (include in sync and job listings)</span>
          </label>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {isEdit ? "Save Changes" : "Add Company"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/dashboard")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
