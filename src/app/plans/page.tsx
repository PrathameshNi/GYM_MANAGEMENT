"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CreditCard, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const PLAN_DURATIONS = [
  { label: "1 Month", value: "1_month", duration: 1, durationUnit: "months" },
  { label: "3 Months", value: "3_months", duration: 3, durationUnit: "months" },
  { label: "6 Months", value: "6_months", duration: 6, durationUnit: "months" },
  { label: "1 Year", value: "1_year", duration: 12, durationUnit: "months" },
];

const durationToKey = (duration: number, unit: string) => {
  const match = PLAN_DURATIONS.find((d) => d.duration === duration && d.durationUnit === unit);
  return match?.value ?? "1_month";
};

interface Plan {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  durationUnit: string;
  price: number;
  features: string | null;
  isActive: boolean;
}

const emptyForm = {
  name: "",
  description: "",
  durationKey: "1_month",
  price: 0,
  features: "",
};

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<Plan | null>(null);
  const [deletePlan, setDeletePlan] = useState<Plan | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPlans = async () => {
    const res = await fetch("/api/plans");
    setPlans(await res.json());
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const selected = PLAN_DURATIONS.find((d) => d.value === form.durationKey);
    if (!selected) return;
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description || null,
        duration: selected.duration,
        durationUnit: selected.durationUnit,
        price: form.price,
        features: form.features || null,
        isActive: true,
      }),
    });
    if (res.ok) {
      toast.success("Plan created successfully");
      setCreateOpen(false);
      setForm(emptyForm);
      fetchPlans();
    } else {
      toast.error("Failed to create plan");
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPlan) return;
    const selected = PLAN_DURATIONS.find((d) => d.value === form.durationKey);
    if (!selected) return;
    const res = await fetch(`/api/plans/${editPlan.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description || null,
        duration: selected.duration,
        durationUnit: selected.durationUnit,
        price: form.price,
        features: form.features || null,
      }),
    });
    if (res.ok) {
      toast.success("Plan updated successfully");
      setEditOpen(false);
      setEditPlan(null);
      setForm(emptyForm);
      fetchPlans();
    } else {
      toast.error("Failed to update plan");
    }
  };

  const handleDelete = async () => {
    if (!deletePlan) return;
    const res = await fetch(`/api/plans/${deletePlan.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Plan deleted");
      setDeleteOpen(false);
      setDeletePlan(null);
      fetchPlans();
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to delete plan");
    }
  };

  const handleToggleActive = async (plan: Plan) => {
    const res = await fetch(`/api/plans/${plan.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !plan.isActive }),
    });
    if (res.ok) {
      toast.success(plan.isActive ? "Plan deactivated" : "Plan activated");
      fetchPlans();
    } else {
      toast.error("Failed to update plan status");
    }
  };

  const openEdit = (plan: Plan) => {
    setEditPlan(plan);
    setForm({
      name: plan.name,
      description: plan.description || "",
      durationKey: durationToKey(plan.duration, plan.durationUnit),
      price: plan.price,
      features: plan.features || "",
    });
    setEditOpen(true);
  };

  const openDelete = (plan: Plan) => {
    setDeletePlan(plan);
    setDeleteOpen(true);
  };

  const durationLabel = (duration: number, unit: string) => {
    if (unit === "months" && duration === 1) return "1 Month";
    if (unit === "months" && duration === 3) return "3 Months";
    if (unit === "months" && duration === 6) return "6 Months";
    if (unit === "months" && duration === 12) return "1 Year";
    return `${duration} ${unit}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl uppercase tracking-wide">Plans</h1>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button><Plus className="h-4 w-4 mr-2" />Add Plan</Button>}>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading uppercase tracking-wide">Create New Plan</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label>Plan Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <Label>Description</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <Label>Duration</Label>
                <Select value={form.durationKey} onValueChange={(v) => setForm({ ...form, durationKey: v ?? "1_month" })}>
                  <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                  <SelectContent>
                    {PLAN_DURATIONS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Price (₹)</Label>
                <Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) })} required />
              </div>
              <div>
                <Label>Features (comma-separated)</Label>
                <Input value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Gym access,Group classes,Locker" />
              </div>
              <Button type="submit" className="w-full">Create Plan</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <Card key={plan.id} className={cn("plate-stripe", plan.isActive ? "" : "opacity-60")}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 font-heading uppercase tracking-wide">
                  <CreditCard className="h-5 w-5" />
                  {plan.name}
                </CardTitle>
                <Badge variant={plan.isActive ? "default" : "secondary"}>
                  {plan.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {plan.description && <p className="text-sm text-muted-foreground">{plan.description}</p>}
              <p className="font-heading text-2xl uppercase">₹{plan.price}</p>
              <p className="text-sm text-muted-foreground">
                {durationLabel(plan.duration, plan.durationUnit)}
              </p>
              {plan.features && (
                <div className="flex flex-wrap gap-1">
                  {plan.features.split(",").map((f) => (
                    <Badge key={f} variant="outline" className="text-xs">{f.trim()}</Badge>
                  ))}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(plan)}>
                  <Pencil className="h-3 w-3 mr-1" />Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleToggleActive(plan)}>
                  {plan.isActive ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="destructive" size="sm" onClick={() => openDelete(plan)}>
                  <Trash2 className="h-3 w-3 mr-1" />Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={editOpen} onOpenChange={(open) => {
        setEditOpen(open);
        if (!open) { setEditPlan(null); setForm(emptyForm); }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading uppercase tracking-wide">Edit Plan</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div>
              <Label>Plan Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <Label>Duration</Label>
              <Select value={form.durationKey} onValueChange={(v) => setForm({ ...form, durationKey: v ?? "1_month" })}>
                <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                <SelectContent>
                  {PLAN_DURATIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Price (₹)</Label>
              <Input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) })} required />
            </div>
            <div>
              <Label>Features (comma-separated)</Label>
              <Input value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Gym access,Group classes,Locker" />
            </div>
            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={(open) => {
        setDeleteOpen(open);
        if (!open) setDeletePlan(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading uppercase tracking-wide">Delete Plan</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <span className="font-semibold">{deletePlan?.name}</span>?
            This action cannot be undone. Plans with existing memberships cannot be deleted.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Plan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
