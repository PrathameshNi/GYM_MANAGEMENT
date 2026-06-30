import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const plan = await prisma.plan.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({ error: "Failed to update plan" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const memberships = await prisma.membership.findMany({
      where: { planId: id },
    });
    if (memberships.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete plan with active memberships" },
        { status: 400 }
      );
    }
    await prisma.plan.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete plan" }, { status: 500 });
  }
}
