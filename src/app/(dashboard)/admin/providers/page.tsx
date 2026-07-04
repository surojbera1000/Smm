"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Plus, Edit, Trash2, Server } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function AdminProvidersPage() {
  const { toast } = useToast();
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProvider, setEditProvider] = useState<any>(null);
  const [form, setForm] = useState({ name: "", apiUrl: "", apiKey: "", status: true });

  useEffect(() => { fetchProviders(); }, []);

  const fetchProviders = async () => {
    try {
      const res = await fetch("/api/admin/providers");
      if (res.ok) setProviders(await res.json());
    } catch (e) {} finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditProvider(null);
    setForm({ name: "", apiUrl: "", apiKey: "", status: true });
    setShowModal(true);
  };

  const openEdit = (p: any) => {
    setEditProvider(p);
    setForm({ name: p.name, apiUrl: p.apiUrl, apiKey: p.apiKey, status: p.status });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editProvider ? `/api/admin/providers/${editProvider.id}` : "/api/admin/providers";
    const method = editProvider ? "PUT" : "POST";
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { toast(editProvider ? "Updated!" : "Created!", "success"); setShowModal(false); fetchProviders(); }
      else toast("Failed", "error");
    } catch { toast("Error", "error"); }
  };

  const checkBalance = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/providers/${id}/balance`);
      if (res.ok) {
        const d = await res.json();
        toast(`Provider balance: ${formatCurrency(d.balance)}`, "info");
        fetchProviders();
      } else toast("Failed to check balance", "error");
    } catch { toast("Error", "error"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this provider?")) return;
    try {
      const res = await fetch(`/api/admin/providers/${id}`, { method: "DELETE" });
      if (res.ok) { toast("Deleted", "success"); fetchProviders(); }
    } catch { toast("Error", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">API Providers</h1>
        <Button onClick={openCreate}><Plus size={16} className="mr-2" />Add Provider</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : providers.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">URL</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Balance</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {providers.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50">
                    <td className="py-3 px-4 font-medium">{p.name}</td>
                    <td className="py-3 px-4 text-xs text-gray-600 max-w-[200px] truncate">{p.apiUrl}</td>
                    <td className="py-3 px-4">{formatCurrency(p.balance)}</td>
                    <td className="py-3 px-4"><Badge variant={p.status ? "success" : "danger"}>{p.status ? "Active" : "Disabled"}</Badge></td>
                    <td className="py-3 px-4 flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => checkBalance(p.id)}>Check</Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit size={14} /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 size={14} className="text-red-500" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Server size={40} className="mx-auto mb-2 text-gray-300" />
              <p>No providers configured</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editProvider ? "Edit Provider" : "Add Provider"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. MainProvider" />
          <Input label="API URL" value={form.apiUrl} onChange={(e) => setForm({ ...form, apiUrl: e.target.value })} required placeholder="https://provider.com/api/v2" />
          <Input label="API Key" value={form.apiKey} onChange={(e) => setForm({ ...form, apiKey: e.target.value })} required />
          <Button type="submit" className="w-full">{editProvider ? "Update" : "Create"}</Button>
        </form>
      </Modal>
    </div>
  );
}
