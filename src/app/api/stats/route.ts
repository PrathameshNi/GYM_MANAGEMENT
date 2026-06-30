import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const totalMembers = await prisma.member.count();
    const activeMembers = await prisma.member.count({ where: { status: "active" } });
    const inactiveMembers = await prisma.member.count({ where: { status: "inactive" } });
    const totalTrainers = await prisma.trainer.count();
    const activeTrainers = await prisma.trainer.count({ where: { status: "active" } });
    const totalEquipment = await prisma.equipment.count();
    const availableEquipment = await prisma.equipment.count({ where: { status: "available" } });
    const maintenanceEquipment = await prisma.equipment.count({ where: { status: "under_maintenance" } });
    const activeMemberships = await prisma.membership.count({ where: { status: "active" } });
    const totalRevenue = await prisma.payment.aggregate({ _sum: { amount: true } });
    const todayAttendance = await prisma.attendance.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });
    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: { paymentDate: "desc" },
      include: { member: true },
    });
    const recentMembers = await prisma.member.findMany({
      take: 5,
      orderBy: { joinDate: "desc" },
    });

    return NextResponse.json({
      totalMembers,
      activeMembers,
      inactiveMembers,
      totalTrainers,
      activeTrainers,
      totalEquipment,
      availableEquipment,
      maintenanceEquipment,
      activeMemberships,
      totalRevenue: totalRevenue._sum.amount || 0,
      todayAttendance,
      recentPayments,
      recentMembers,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
