"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "25" });
      if (statusFilter) params.append("status", statusFilter);
      const res = await fetch(`/api/admin/orders?${params}`);
      if (res.ok) {
        const d = await res.json();
        setOrders(d.orders);
        setTotalPages(d.totalPages);
      }
    } catch (e) {} finally { setLoading(false); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) { toast("Status updated", "success"); fetchOrders(); }
      else toast("Failed to update", "error");
    } catch { toast("Error", "error"); }
  };

  const getStatusBadge = (s: string) => {
    const m: any = { COMPLETED: "success", IN_PROGRESS: "info", PROCESSING: "info", PENDING: "warning", PARTIAL: "secondary", CANCELLED: "danger", REFUNDED: "danger" };
    return m[s] || "default";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">All Status</option>
          {["PENDING","PROCESSING","IN_PROGRESS","COMPLETED","PARTIAL","CANCELLED","REFUNDED"].map(s => (
            <option key={s} value={s}>{s.replace("_"," ")}</option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50/50">
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">ID</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Service</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Link</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Qty</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Charge</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-3 font-mono text-xs">{o.id.slice(0,8)}</td>
                        <td className="py-3 px-3">{o.user?.username}</td>
                        <td className="py-3 px-3 max-w-[150px] truncate">{o.service?.name}</td>
                        <td className="py-3 px-3 max-w-[120px] truncate text-blue-600 text-xs">{o.link}</td>
                        <td className="py-3 px-3">{o.quantity.toLocaleString()}</td>
                        <td className="py-3 px-3 font-medium">{formatCurrency(o.charge)}</td>
                        <td className="py-3 px-3"><Badge variant={getStatusBadge(o.status)}>{o.status.replace("_"," ")}</Badge></td>
                        <td className="py-3 px-3 text-xs text-gray-500">{formatDate(o.createdAt)}</td>
                        <td className="py-3 px-3">
                          <select
                            value={o.status}
                            onChange={(e) => updateStatus(o.id, e.target.value)}
                            className="px-2 py-1 border rounded text-xs"
                          >
                            {["PENDING","PROCESSING","IN_PROGRESS","COMPLETED","PARTIAL","CANCELLED","REFUNDED"].map(s => (
                              <option key={s} value={s}>{s.replace("_"," ")}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(page-1)} disabled={page<=1}><ChevronLeft size={16} /></Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(page+1)} disabled={page>=totalPages}><ChevronRight size={16} /></Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
