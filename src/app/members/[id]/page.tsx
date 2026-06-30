"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Mail, Phone, Calendar, User, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface MemberDetail {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  joinDate: string;
  status: string;
  address: string | null;
  emergencyContact: string | null;
  notes: string | null;
  memberships: {
    id: string;
    status: string;
    startDate: string;
    endDate: string;
    plan: { name: string; price: number; duration: number; durationUnit: string };
    payments: { id: string; amount: number; paymentDate: string; paymentMethod: string; status: string }[];
  }[];
  attendance: { id: string; date: string; checkIn: string; checkOut: string | null }[];
  payments: { id: string; amount: number; paymentDate: string; paymentMethod: string; status: string; receiptNumber: string | null }[];
}

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    fetch(`/api/members/${params.id}`)
      .then((res) => res.json())
      .then(setMember);
  }, [params.id]);

  if (!member) return <div className="p-8 text-muted-foreground">Loading...</div>;

  const activeMembership = member.memberships.find((ms) => ms.status === "active");
  const remainingDays = activeMembership
    ? Math.max(0, Math.ceil((new Date(activeMembership.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const handleDelete = async () => {
    const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Member deleted");
      router.push("/members");
    } else {
      toast.error("Failed to delete member");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/members")} className="text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-2" />Back to Members
        </Button>
        <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="h-3 w-3 mr-1" />Delete Member
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="plate-stripe">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading uppercase tracking-wide">
              <User className="h-5 w-5" />
              {member.firstName} {member.lastName}
              <Badge variant={member.status === "active" ? "default" : "secondary"}>
                {member.status}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{member.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{member.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>{member.gender}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
            </div>
            {member.address && <p className="text-sm text-muted-foreground">Address: {member.address}</p>}
            {member.emergencyContact && <p className="text-sm text-muted-foreground">Emergency: {member.emergencyContact}</p>}
          </CardContent>
        </Card>

        <Card className="plate-stripe">
          <CardHeader>
            <CardTitle className="font-heading uppercase tracking-wide">Current Membership</CardTitle>
          </CardHeader>
          <CardContent>
            {activeMembership ? (
              <div className="border rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-lg uppercase tracking-wide">{activeMembership.plan.name}</span>
                  <Badge variant="default">Active</Badge>
                </div>
                <p className="text-sm text-muted-foreground font-mono">
                  {new Date(activeMembership.startDate).toLocaleDateString()} — {new Date(activeMembership.endDate).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className={remainingDays !== null && remainingDays <= 7 ? "text-destructive font-heading uppercase" : "font-heading uppercase"}>
                      {remainingDays} days remaining
                    </span>
                  </div>
                </div>
                <p className="font-heading text-xl uppercase">₹{activeMembership.plan.price}</p>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No active membership</p>
            )}
            <Separator className="my-4" />
            <div className="space-y-3">
              <p className="text-sm font-medium text-muted-foreground font-heading uppercase tracking-wide">History</p>
              {member.memberships.map((ms) => (
                <div key={ms.id} className="border rounded-md p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-heading uppercase tracking-wide">{ms.plan.name}</span>
                    <Badge variant={ms.status === "active" ? "default" : "secondary"}>
                      {ms.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground font-mono">
                    {new Date(ms.startDate).toLocaleDateString()} — {new Date(ms.endDate).toLocaleDateString()}
                  </p>
                  <p className="font-heading uppercase">₹{ms.plan.price}</p>
                </div>
              ))}
              {member.memberships.length === 0 && <p className="text-muted-foreground">No memberships</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading uppercase tracking-wide">Attendance (Last 30)</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {member.attendance.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono">{new Date(a.date).toLocaleDateString()}</TableCell>
                    <TableCell className="font-mono">{new Date(a.checkIn).toLocaleTimeString()}</TableCell>
                    <TableCell className="font-mono">{a.checkOut ? new Date(a.checkOut).toLocaleTimeString() : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {member.attendance.length === 0 && <p className="text-muted-foreground text-center py-4">No attendance records</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading uppercase tracking-wide">Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {member.payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono">{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                    <TableCell className="font-heading uppercase">₹{p.amount.toFixed(2)}</TableCell>
                    <TableCell>{p.paymentMethod}</TableCell>
                    <TableCell>
                      <Badge variant={p.status === "completed" ? "default" : "secondary"}>
                        {p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {member.payments.length === 0 && <p className="text-muted-foreground text-center py-4">No payments</p>}
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading uppercase tracking-wide">Delete Member</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete {member.firstName} {member.lastName}? This will also remove their memberships, attendance records, and payment history. This action cannot be undone.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Member</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
