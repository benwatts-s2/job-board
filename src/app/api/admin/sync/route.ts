import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncAllCompanies, syncCompany } from "@/lib/sync";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { companyId } = body;

  try {
    if (companyId) {
      const result = await syncCompany(companyId);
      return NextResponse.json({ results: [result] });
    } else {
      const results = await syncAllCompanies();
      return NextResponse.json({ results });
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Sync failed" },
      { status: 500 }
    );
  }
}
