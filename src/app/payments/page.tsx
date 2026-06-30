"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Receipt, DollarSign } from "lucide-react";

interface Payment {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  status: string;
  receiptNumber: string | null;
  member: { firstName: string; lastName: string };
  membership: { plan: { name: string } };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);

  const fetchPayments = async () => {
    const res = await fetch("/api/payments");
    setPayments(await res.json());
  };

  useEffect(() => { fetchPayments(); }, []);

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl uppercase tracking-wide">Payments</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">₹{totalRevenue.toFixed(0)}</div>
          </CardContent>
        </Card>
        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Payments</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">{payments.length}</div>
          </CardContent>
        </Card>
        <Card className="plate-stripe">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-heading text-3xl uppercase">
              {payments.filter((p) => p.status === "completed").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading uppercase tracking-wide">Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.member.firstName} {p.member.lastName}</TableCell>
                  <TableCell>{p.membership?.plan?.name || "—"}</TableCell>
                  <TableCell className="font-heading uppercase">₹{p.amount.toFixed(2)}</TableCell>
                  <TableCell>{p.paymentMethod}</TableCell>
                  <TableCell className="font-mono">{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={p.status === "completed" ? "default" : "secondary"}>
                      {p.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
