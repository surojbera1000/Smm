"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ClipboardList, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface Order {
  id: string;
  link: string;
  quantity: number;
  charge: number;
  status: string;
  startCount: number | null;
  remains: number | null;
  createdAt: string;
  service: { name: string };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (statusFilter) params.append("status", statusFilter);
      if (search) params.append("search", search);

      const res = await fetch(`/api/orders?${params}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "info" | "danger" | "secondary"> = {
      COMPLETED: "success",
      IN_PROGRESS: "info",
      PROCESSING: "info",
      PENDING: "warning",
      PARTIAL: "secondary",
      CANCELLED: "danger",
      REFUNDED: "danger",
    };
    return map[status] || "default";
  };

  const statuses = ["", "PENDING", "PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELLED", "REFUNDED"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <p className="text-gray-500 mt-1">View and track all your orders</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle>Orders</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by ID or link..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && fetchOrders()}
                  className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full sm:w-[200px]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">All Status</option>
                {statuses.filter(Boolean).map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : orders.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">ID</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Service</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Link</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Qty</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Charge</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Remains</th>
                      <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-2 font-mono text-xs">{order.id.slice(0, 8)}</td>
                        <td className="py-3 px-2 max-w-[180px] truncate">{order.service.name}</td>
                        <td className="py-3 px-2 max-w-[150px] truncate text-blue-600">
                          <a href={order.link} target="_blank" rel="noopener noreferrer">{order.link}</a>
                        </td>
                        <td className="py-3 px-2">{order.quantity.toLocaleString()}</td>
                        <td className="py-3 px-2 font-medium">{formatCurrency(order.charge)}</td>
                        <td className="py-3 px-2">
                          <Badge variant={getStatusBadge(order.status)}>{order.status.replace("_", " ")}</Badge>
                        </td>
                        <td className="py-3 px-2">{order.remains ?? "-"}</td>
                        <td className="py-3 px-2 text-gray-500 text-xs">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page <= 1}
                  >
                    <ChevronLeft size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages}
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ClipboardList size={48} className="mx-auto mb-3 text-gray-300" />
              <p className="font-medium">No orders found</p>
              <p className="text-sm mt-1">Your order history will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
