"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Package,
  Clock,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  totalServices: number;
  recentOrders: any[];
  recentUsers: any[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) setStats(await res.json());
    } catch (e) {
      console.error("Failed to fetch admin stats");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const cards = [
    { title: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { title: "Today Orders", value: stats?.todayOrders || 0, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Today Revenue", value: formatCurrency(stats?.todayRevenue || 0), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Pending Orders", value: stats?.pendingOrders || 0, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.title}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${c.bg}`}>
                    <Icon size={22} className={c.color} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{c.title}</p>
                    <p className="text-xl font-bold text-gray-900">{c.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
          <CardContent>
            {stats?.recentOrders?.length ? (
              <div className="space-y-3">
                {stats.recentOrders.map((o: any) => (
                  <div key={o.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{o.user?.username}</p>
                      <p className="text-xs text-gray-500">{o.service?.name?.slice(0, 30)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{formatCurrency(o.charge)}</p>
                      <p className="text-xs text-gray-500">{formatDate(o.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No orders yet</p>}
          </CardContent>
        </Card>

        {/* Recent Users */}
        <Card>
          <CardHeader><CardTitle>Recent Users</CardTitle></CardHeader>
          <CardContent>
            {stats?.recentUsers?.length ? (
              <div className="space-y-3">
                {stats.recentUsers.map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{u.username}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    <p className="text-xs text-gray-500">{formatDate(u.createdAt)}</p>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No users yet</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
