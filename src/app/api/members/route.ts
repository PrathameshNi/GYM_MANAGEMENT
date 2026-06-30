import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    if (status) {
      where.status = status;
    }

    const members = await prisma.member.findMany({
      where,
      include: {
        memberships: {
          where: { status: "active" },
          include: { plan: true },
        },
      },
      orderBy: { joinDate: "desc" },
    });

    const enriched = members.map((m) => {
      const activeMembership = m.memberships[0];
      let remainingDays: number | null = null;
      let nextDue: string | null = null;

      if (activeMembership) {
        const now = new Date();
        const end = new Date(activeMembership.endDate);
        const diff = end.getTime() - now.getTime();
        remainingDays = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
        nextDue = activeMembership.endDate.toISOString();
      }

      return {
        ...m,
        remainingDays,
        nextDue,
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planId, ...memberData } = body;

    const member = await prisma.member.create({ data: memberData });

    if (planId) {
      const plan = await prisma.plan.findUnique({ where: { id: planId } });
      if (plan) {
        const startDate = new Date();
        const endDate = addMonths(startDate, plan.duration);
        const membership = await prisma.membership.create({
          data: {
            memberId: member.id,
            planId: plan.id,
            startDate,
            endDate,
            status: "active",
          },
        });
        await prisma.payment.create({
          data: {
            memberId: member.id,
            membershipId: membership.id,
            amount: plan.price,
            paymentMethod: "cash",
            status: "completed",
          },
        });
      }
    }

    const result = await prisma.member.findUnique({
      where: { id: member.id },
      include: {
        memberships: {
          where: { status: "active" },
          include: { plan: true },
        },
      },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create member" }, { status: 500 });
  }
}
