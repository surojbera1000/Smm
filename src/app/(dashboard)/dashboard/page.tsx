"use client";

import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ShoppingCart,
  DollarSign,
  Clock,
  CheckCircle,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSpent: number;
  balance: number;
  recentOrders: any[];
  announcements: any[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Balance",
      value: formatCurrency(session?.user?.balance || 0),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: stats?.pendingOrders || 0,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      title: "Completed",
      value: stats?.completedOrders || 0,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Total Spent",
      value: formatCurrency(stats?.totalSpent || 0),
      icon: TrendingUp,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {session?.user?.name || "User"}!
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s your account overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                    <Icon size={20} className={stat.color} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{stat.title}</p>
                    <p className="text-lg font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Announcements */}
      {stats?.announcements && stats.announcements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle size={18} className="text-blue-600" />
              Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.announcements.map((ann: any) => (
                <div key={ann.id} className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <h4 className="font-medium text-blue-900">{ann.title}</h4>
                  <p className="text-sm text-blue-700 mt-1">{ann.content}</p>
                  <p className="text-xs text-blue-500 mt-2">{formatDate(ann.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : stats?.recentOrders && stats.recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Service</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Quantity</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Charge</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order: any) => (
                    <tr key={order.id} className="border-b border-gray-50">
                      <td className="py-3 px-2 font-mono text-xs">{order.id.slice(0, 8)}</td>
                      <td className="py-3 px-2 max-w-[200px] truncate">{order.service?.name}</td>
                      <td className="py-3 px-2">{order.quantity.toLocaleString()}</td>
                      <td className="py-3 px-2 font-medium">{formatCurrency(order.charge)}</td>
                      <td className="py-3 px-2">
                        <Badge variant={getStatusBadge(order.status)}>{order.status.replace("_", " ")}</Badge>
                      </td>
                      <td className="py-3 px-2 text-gray-500">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <ShoppingCart size={40} className="mx-auto mb-3 text-gray-300" />
              <p>No orders yet. Place your first order!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
