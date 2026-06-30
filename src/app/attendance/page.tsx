"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CalendarCheck, LogOut } from "lucide-react";
import { toast } from "sonner";

interface Member {
  id: string;
  firstName: string;
  lastName: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  member: Member;
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");

  const fetchAttendance = async () => {
    const res = await fetch("/api/attendance");
    setRecords(await res.json());
  };

  const fetchMembers = async () => {
    const res = await fetch("/api/members?status=active");
    setMembers(await res.json());
  };

  useEffect(() => { fetchAttendance(); fetchMembers(); }, []);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) {
      toast.error("Please select a member");
      return;
    }
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: selectedMember,
        checkIn: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      toast.success("Check-in recorded");
      setDialogOpen(false);
      setSelectedMember("");
      fetchAttendance();
    } else {
      toast.error("Failed to record check-in");
    }
  };

  const handleCheckOut = async (recordId: string) => {
    const res = await fetch("/api/attendance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: recordId,
        checkOut: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      toast.success("Check-out recorded");
      fetchAttendance();
    } else {
      toast.error("Failed to record check-out");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl uppercase tracking-wide">Attendance</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button><Plus className="h-4 w-4 mr-2" />Check In</Button>}>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading uppercase tracking-wide">Record Check-In</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div>
                <Label>Member</Label>
                <Select value={selectedMember} onValueChange={(v) => setSelectedMember(v ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.firstName} {m.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Check In Now</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading uppercase tracking-wide">
            <CalendarCheck className="h-5 w-5" />
            Attendance Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.member.firstName} {r.member.lastName}</TableCell>
                  <TableCell className="font-mono">{new Date(r.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-mono">{new Date(r.checkIn).toLocaleTimeString()}</TableCell>
                  <TableCell className="font-mono">{r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : "—"}</TableCell>
                  <TableCell>
                    <Badge variant={r.checkOut ? "default" : "secondary"}>
                      {r.checkOut ? "Checked out" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {!r.checkOut && (
                      <Button variant="outline" size="sm" onClick={() => handleCheckOut(r.id)}>
                        <LogOut className="h-3 w-3 mr-1" />Check Out
                      </Button>
                    )}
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
