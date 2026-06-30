"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Dumbbell, Mail, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Trainer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialization: string;
  certification: string | null;
  hireDate: string;
  status: string;
  salary: number | null;
}

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    specialization: "",
    certification: "",
    salary: 0,
  });

  const fetchTrainers = async () => {
    const res = await fetch("/api/trainers");
    setTrainers(await res.json());
  };

  useEffect(() => { fetchTrainers(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/trainers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, status: "active" }),
    });
    if (res.ok) {
      toast.success("Trainer added successfully");
      setDialogOpen(false);
      setForm({ firstName: "", lastName: "", email: "", phone: "", specialization: "", certification: "", salary: 0 });
      fetchTrainers();
    } else {
      toast.error("Failed to add trainer");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/trainers/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Trainer removed");
      setDeleteId(null);
      fetchTrainers();
    } else {
      toast.error("Failed to remove trainer");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl uppercase tracking-wide">Trainers</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button><Plus className="h-4 w-4 mr-2" />Add Trainer</Button>}>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading uppercase tracking-wide">Add New Trainer</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div>
                <Label>Specialization</Label>
                <Input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required />
              </div>
              <div>
                <Label>Certification</Label>
                <Input value={form.certification} onChange={(e) => setForm({ ...form, certification: e.target.value })} />
              </div>
              <div>
                <Label>Salary</Label>
                <Input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: parseFloat(e.target.value) })} />
              </div>
              <Button type="submit" className="w-full">Add Trainer</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trainers.map((t) => (
          <Card key={t.id} className="plate-stripe">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 font-heading uppercase tracking-wide">
                  <Dumbbell className="h-5 w-5" />
                  {t.firstName} {t.lastName}
                </CardTitle>
                <Badge variant={t.status === "active" ? "default" : "secondary"}>
                  {t.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{t.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{t.phone}</span>
              </div>
              <p className="font-heading uppercase tracking-wide text-sm">{t.specialization}</p>
              {t.certification && <Badge variant="outline">{t.certification}</Badge>}
              {t.salary && <p className="text-sm text-muted-foreground font-mono">Salary: ₹{t.salary.toLocaleString()}</p>}
              <p className="text-xs text-muted-foreground font-mono">Hired: {new Date(t.hireDate).toLocaleDateString()}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2 text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteId(t.id)}
              >
                <Trash2 className="h-3 w-3 mr-1" />Remove
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading uppercase tracking-wide">Remove Trainer</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove this trainer? This action cannot be undone.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Remove</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
