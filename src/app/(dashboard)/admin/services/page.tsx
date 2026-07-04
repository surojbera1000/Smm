"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Plus, Edit, Trash2, Package } from "lucide-react";

interface Service {
  id: string;
  name: string;
  rate: number;
  min: number;
  max: number;
  status: boolean;
  category: { id: string; name: string };
}

interface Category {
  id: string;
  name: string;
}

export default function AdminServicesPage() {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editService, setEditService] = useState<Service | null>(null);
  const [form, setForm] = useState({
    name: "", categoryId: "", rate: "", min: "", max: "",
    description: "", averageTime: "", status: true,
  });

  useEffect(() => { fetchServices(); fetchCategories(); }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/admin/services");
      if (res.ok) setServices(await res.json());
    } catch (e) {} finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/services/categories");
      if (res.ok) setCategories(await res.json());
    } catch (e) {}
  };

  const openCreate = () => {
    setEditService(null);
    setForm({ name: "", categoryId: "", rate: "", min: "", max: "", description: "", averageTime: "", status: true });
    setShowModal(true);
  };

  const openEdit = (s: Service) => {
    setEditService(s);
    setForm({
      name: s.name, categoryId: s.category.id, rate: String(s.rate),
      min: String(s.min), max: String(s.max), description: "", averageTime: "", status: s.status,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editService ? `/api/admin/services/${editService.id}` : "/api/admin/services";
    const method = editService ? "PUT" : "POST";
    try {
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form, rate: parseFloat(form.rate),
          min: parseInt(form.min), max: parseInt(form.max),
        }),
      });
      if (res.ok) {
        toast(editService ? "Service updated!" : "Service created!", "success");
        setShowModal(false);
        fetchServices();
      } else {
        const d = await res.json();
        toast(d.error || "Failed", "error");
      }
    } catch { toast("Something went wrong", "error"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (res.ok) { toast("Deleted", "success"); fetchServices(); }
    } catch { toast("Failed to delete", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Services</h1>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />Add Service</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50/50">
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Service</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Rate/1K</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Min</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Max</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4 max-w-[250px] truncate font-medium">{s.name}</td>
                      <td className="py-3 px-4">{s.category.name}</td>
                      <td className="py-3 px-4">${s.rate}</td>
                      <td className="py-3 px-4">{s.min.toLocaleString()}</td>
                      <td className="py-3 px-4">{s.max.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <Badge variant={s.status ? "success" : "danger"}>{s.status ? "Active" : "Disabled"}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Edit size={14} /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}><Trash2 size={14} className="text-red-500" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {services.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Package size={40} className="mx-auto mb-2 text-gray-300" />
                  <p>No services yet</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editService ? "Edit Service" : "Add Service"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white" required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Rate/1K ($)" type="number" step="0.01" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} required />
            <Input label="Min" type="number" value={form.min} onChange={(e) => setForm({ ...form, min: e.target.value })} required />
            <Input label="Max" type="number" value={form.max} onChange={(e) => setForm({ ...form, max: e.target.value })} required />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Average Time" value={form.averageTime} onChange={(e) => setForm({ ...form, averageTime: e.target.value })} placeholder="e.g. 0-6 hours" />
          <Button type="submit" className="w-full">{editService ? "Update" : "Create"} Service</Button>
        </form>
      </Modal>
    </div>
  );
}
