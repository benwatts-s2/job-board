import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      _count: { select: { jobs: { where: { isActive: true } } } },
      syncLogs: { orderBy: { syncedAt: "desc" }, take: 5 },
    },
  });

  if (!company) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ company });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { name, ashbySlug, website, fundingStage, description, logoUrl, hqLocation, isActive } = body;

  const company = await prisma.company.update({
    where: { id },
    data: {
      name: name?.trim(),
      ashbySlug: ashbySlug?.trim().toLowerCase(),
      website: website?.trim() || null,
      fundingStage: fundingStage || null,
      description: description?.trim() || null,
      logoUrl: logoUrl?.trim() || null,
      hqLocation: hqLocation?.trim() || null,
      isActive: isActive ?? true,
    },
  });

  return NextResponse.json({ company });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.company.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
