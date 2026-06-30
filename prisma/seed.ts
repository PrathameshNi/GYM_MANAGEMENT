import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.payment.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.trainer.deleteMany();
  await prisma.member.deleteMany();
  await prisma.plan.deleteMany();

  const basicPlan = await prisma.plan.create({
    data: { name: "1 Month", description: "1 month gym access", duration: 1, durationUnit: "months", price: 29.99, features: "Gym access,Locker", isActive: true },
  });
  const standardPlan = await prisma.plan.create({
    data: { name: "3 Months", description: "3 months membership with classes", duration: 3, durationUnit: "months", price: 79.99, features: "Gym access,Group classes,Locker", isActive: true },
  });
  const premiumPlan = await prisma.plan.create({
    data: { name: "6 Months", description: "6 months full access with personal training", duration: 6, durationUnit: "months", price: 149.99, features: "Gym access,Group classes,Personal training,Locker,Sauna", isActive: true },
  });
  const annualPlan = await prisma.plan.create({
    data: { name: "1 Year", description: "Annual membership — best value", duration: 12, durationUnit: "months", price: 249.99, features: "Gym access,Group classes,Personal training,Locker,Sauna,Nutrition plan", isActive: true },
  });

  const john = await prisma.member.create({ data: { firstName: "John", lastName: "Doe", email: "john@example.com", phone: "555-0101", gender: "male", status: "active" } });
  const jane = await prisma.member.create({ data: { firstName: "Jane", lastName: "Smith", email: "jane@example.com", phone: "555-0102", gender: "female", status: "active" } });
  const mike = await prisma.member.create({ data: { firstName: "Mike", lastName: "Johnson", email: "mike@example.com", phone: "555-0103", gender: "male", status: "active" } });
  const emily = await prisma.member.create({ data: { firstName: "Emily", lastName: "Davis", email: "emily@example.com", phone: "555-0104", gender: "female", status: "inactive" } });
  const chris = await prisma.member.create({ data: { firstName: "Chris", lastName: "Wilson", email: "chris@example.com", phone: "555-0105", gender: "male", status: "active" } });

  const now = new Date();
  const addMonths = (date: Date, months: number) => {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  };

  const johnMs = await prisma.membership.create({ data: { memberId: john.id, planId: annualPlan.id, startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), endDate: addMonths(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), 12), status: "active" } });
  const janeMs = await prisma.membership.create({ data: { memberId: jane.id, planId: premiumPlan.id, startDate: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), endDate: addMonths(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), 6), status: "active" } });
  const mikeMs = await prisma.membership.create({ data: { memberId: mike.id, planId: standardPlan.id, startDate: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000), endDate: addMonths(new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000), 3), status: "active" } });
  const chrisMs = await prisma.membership.create({ data: { memberId: chris.id, planId: basicPlan.id, startDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000), endDate: addMonths(new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000), 1), status: "active" } });

  await prisma.payment.createMany({
    data: [
      { memberId: john.id, membershipId: johnMs.id, amount: 249.99, paymentMethod: "card", status: "completed" },
      { memberId: jane.id, membershipId: janeMs.id, amount: 149.99, paymentMethod: "cash", status: "completed" },
      { memberId: mike.id, membershipId: mikeMs.id, amount: 79.99, paymentMethod: "bank_transfer", status: "completed" },
      { memberId: chris.id, membershipId: chrisMs.id, amount: 29.99, paymentMethod: "online", status: "completed" },
    ],
  });

  const trainerData = [
    { firstName: "Alex", lastName: "Turner", email: "alex@gym.com", phone: "555-0201", specialization: "Weight Training", certification: "NASM-CPT", salary: 45000 },
    { firstName: "Sarah", lastName: "Lee", email: "sarah@gym.com", phone: "555-0202", specialization: "Yoga & Pilates", certification: "RYT-200", salary: 40000 },
    { firstName: "Marcus", lastName: "Brown", email: "marcus@gym.com", phone: "555-0203", specialization: "CrossFit", certification: "CF-L1", salary: 50000 },
  ];
  for (const t of trainerData) {
    await prisma.trainer.create({ data: t });
  }

  const equipmentData = [
    { name: "Treadmill Pro X500", category: "Cardio", brand: "ProForm", condition: "good", status: "available" },
    { name: "Bench Press Station", category: "Strength", brand: "Rogue", condition: "good", status: "available" },
    { name: "Smith Machine", category: "Strength", brand: "Matrix", condition: "good", status: "available" },
    { name: "Elliptical Trainer", category: "Cardio", brand: "NordicTrack", condition: "maintenance", status: "under_maintenance" },
    { name: "Rowing Machine", category: "Cardio", brand: "Concept2", condition: "good", status: "available" },
  ];
  for (const e of equipmentData) {
    await prisma.equipment.create({ data: e });
  }

  await prisma.attendance.createMany({
    data: [
      { memberId: john.id, date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), checkIn: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000), checkOut: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000) },
      { memberId: jane.id, date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), checkIn: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000), checkOut: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000) },
      { memberId: mike.id, date: now, checkIn: new Date(now.getTime() + 6 * 60 * 60 * 1000) },
    ],
  });
}

main()
  .then(() => console.log("Seed completed"))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
