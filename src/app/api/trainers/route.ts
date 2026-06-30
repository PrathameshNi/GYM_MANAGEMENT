import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const trainers = await prisma.trainer.findMany({ orderBy: { hireDate: "desc" } });
    return NextResponse.json(trainers);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch trainers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const trainer = await prisma.trainer.create({ data: body });
    return NextResponse.json(trainer, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create trainer" }, { status: 500 });
  }
}
