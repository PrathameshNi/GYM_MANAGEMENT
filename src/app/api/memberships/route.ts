import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const memberships = await prisma.membership.findMany({
      include: { member: true, plan: true },
      orderBy: { startDate: "desc" },
    });
    return NextResponse.json(memberships);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch memberships" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const membership = await prisma.membership.create({ data: body });
    return NextResponse.json(membership, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create membership" }, { status: 500 });
  }
}
