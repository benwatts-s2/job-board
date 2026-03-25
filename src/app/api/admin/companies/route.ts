import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const companies = await prisma.company.findMany({
    include: {
      _count: { select: { jobs: { where: { isActive: true } } } },
      syncLogs: {
        orderBy: { syncedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ companies });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, ashbySlug, website, fundingStage, description, logoUrl, hqLocation } = body;

  if (!name || !ashbySlug) {
    return NextResponse.json({ error: "Name and Ashby slug are required" }, { status: 400 });
  }

  try {
    const company = await prisma.company.create({
      data: {
        name: name.trim(),
        ashbySlug: ashbySlug.trim().toLowerCase(),
        website: website?.trim() || null,
        fundingStage: fundingStage || null,
        description: description?.trim() || null,
        logoUrl: logoUrl?.trim() || null,
        hqLocation: hqLocation?.trim() || null,
      },
    });

    return NextResponse.json({ company }, { status: 201 });
  } catch (error: unknown) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "A company with that Ashby slug already exists" }, { status: 409 });
    }
    throw error;
  }
}
