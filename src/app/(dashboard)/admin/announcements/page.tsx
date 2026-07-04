"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
import { Plus, Edit, Trash2, Megaphone } from "lucide-react";

export default function AdminAnnouncementsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ title: "", content: "", status: true });

  useEffect(() => { fetch_(); }, []);

  const fetch_ = async () => {
    try {
      const res = await fetch("/api/admin/announcements");
      if (res.ok) setItems(await res.json());
    } catch {} finally { setLoading(false); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/admin/announcements/${editing.id}` : "/api/admin/announcements";
    const method = editing ? "PUT" : "POST";
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { toast(editing ? "Updated!" : "Created!", "success"); setShowModal(false); fetch_(); }
      else toast("Failed", "error");
    } catch { toast("Error", "error"); }
  };

  const del = async (id: string) => {
    if (!confirm("Delete?")) return;
    try { await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" }); toast("Deleted", "success"); fetch_(); } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <Button onClick={() => { setEditing(null); setForm({ title: "", content: "", status: true }); setShowModal(true); }}>
          <Plus size={16} className="mr-2" />New
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : items.length > 0 ? (
            <div className="divide-y">
              {items.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-sm text-gray-500 max-w-[400px] truncate">{a.content}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(a.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.status ? "success" : "danger"}>{a.status ? "Active" : "Hidden"}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(a); setForm({ title: a.title, content: a.content, status: a.status }); setShowModal(true); }}><Edit size={14} /></Button>
                    <Button variant="ghost" size="icon" onClick={() => del(a.id)}><Trash2 size={14} className="text-red-500" /></Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Megaphone size={40} className="mx-auto mb-2 text-gray-300" /><p>No announcements</p>
            </div>
          )}
        </CardContent>
      </Card>
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Edit Announcement" : "New Announcement"}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm min-h-[100px] focus:ring-2 focus:ring-blue-500 outline-none" required />
          </div>
          <Button type="submit" className="w-full">{editing ? "Update" : "Create"}</Button>
        </form>
      </Modal>
    </div>
  );
}
