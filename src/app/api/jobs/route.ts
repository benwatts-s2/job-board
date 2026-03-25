import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const search = searchParams.get("search") ?? "";
  const location = searchParams.get("location") ?? "";
  const fundingStage = searchParams.get("fundingStage") ?? "";
  const employmentType = searchParams.get("employmentType") ?? "";
  const remote = searchParams.get("remote");
  const companyId = searchParams.get("company") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = 20;

  const where: Prisma.JobWhereInput = {
    isActive: true,
    company: { isActive: true },
  };

  if (search) {
    where.title = { contains: search, mode: "insensitive" };
  }

  if (location) {
    where.location = { contains: location, mode: "insensitive" };
  }

  if (remote === "true") {
    where.isRemote = true;
  }

  if (employmentType) {
    where.employmentType = employmentType;
  }

  if (fundingStage) {
    where.company = {
      ...((where.company as object) ?? {}),
      fundingStage,
      isActive: true,
    };
  }

  if (companyId) {
    where.companyId = companyId;
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            ashbySlug: true,
            fundingStage: true,
            logoUrl: true,
            hqLocation: true,
            website: true,
          },
        },
      },
      orderBy: [{ postedAt: "desc" }, { syncedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.job.count({ where }),
  ]);

  return NextResponse.json({
    jobs,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}
