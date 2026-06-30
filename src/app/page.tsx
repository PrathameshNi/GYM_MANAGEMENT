"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Dumbbell,
  CalendarCheck,
  DollarSign,
} from "lucide-react";

interface Stats {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  totalTrainers: number;
  activeTrainers: number;
  totalEquipment: number;
  availableEquipment: number;
  maintenanceEquipment: number;
  activeMemberships: number;
  totalRevenue: number;
  todayAttendance: number;
  recentPayments: { id: string; amount: number; paymentDate: string; member: { firstName: string; lastName: string } }[];
  recentMembers: { id: string; firstName: string; lastName: string; joinDate: string; status: string }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then(setStats);
  }, []);

  if (!stats) return <div className="p-8 text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <h1 className="font-heading text-3xl uppercase tracking-wide">Dashboard</h1>
        <Badge variant="outline" className="font-mono text-xs">
          {new Date().toLocaleDateString()}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">{stats.totalMembers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeMembers} active, {stats.inactiveMembers} inactive
            </p>
          </CardContent>
        </Card>

        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Trainers</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">{stats.activeTrainers}</div>
            <p className="text-xs text-muted-foreground mt-1">of {stats.totalTrainers} total</p>
          </CardContent>
        </Card>

        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Checked In Today</CardTitle>
            <CalendarCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase text-primary">{stats.todayAttendance}</div>
            <p className="text-xs text-muted-foreground mt-1">members in the gym now</p>
          </CardContent>
        </Card>

        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">₹{stats.totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.activeMemberships} active memberships</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading uppercase tracking-wide">Equipment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <p className="text-sm font-medium">Available</p>
                <p className="font-heading text-2xl uppercase text-success">{stats.availableEquipment}</p>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Under Maintenance</p>
                <p className="font-heading text-2xl uppercase text-warning">{stats.maintenanceEquipment}</p>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Total</p>
                <p className="font-heading text-2xl uppercase">{stats.totalEquipment}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading uppercase tracking-wide">Recent Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentMembers.map((m) => (
                <div key={m.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {m.firstName} {m.lastName}
                  </span>
                  <Badge variant={m.status === "active" ? "default" : "secondary"}>
                    {m.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading uppercase tracking-wide">Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.recentPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {p.member.firstName} {p.member.lastName}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-sm uppercase">₹{p.amount.toFixed(2)}</span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {new Date(p.paymentDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
