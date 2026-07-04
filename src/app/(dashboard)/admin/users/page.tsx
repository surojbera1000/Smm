"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Search, DollarSign } from "lucide-react";

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showBalance, setShowBalance] = useState<any>(null);
  const [balanceAmount, setBalanceAmount] = useState("");

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${search}` : "";
      const res = await fetch(`/api/admin/users${params}`);
      if (res.ok) setUsers(await res.json());
    } catch (e) {} finally { setLoading(false); }
  };

  const addBalance = async () => {
    if (!showBalance || !balanceAmount) return;
    try {
      const res = await fetch(`/api/admin/users/${showBalance.id}/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(balanceAmount) }),
      });
      if (res.ok) {
        toast("Balance updated", "success");
        setShowBalance(null);
        setBalanceAmount("");
        fetchUsers();
      } else toast("Failed", "error");
    } catch { toast("Error", "error"); }
  };

  const toggleBan = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "BANNED" ? "ACTIVE" : "BANNED";
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) { toast(`User ${newStatus.toLowerCase()}`, "success"); fetchUsers(); }
    } catch { toast("Error", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" placeholder="Search users..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchUsers()}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-[200px] focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Username</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Balance</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Joined</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium">{u.username}</td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4"><Badge variant="info">{u.role}</Badge></td>
                    <td className="py-3 px-4 font-medium text-green-600">{formatCurrency(u.balance)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={u.status === "ACTIVE" ? "success" : "danger"}>{u.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500">{formatDate(u.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setShowBalance(u)}>
                          <DollarSign size={14} />
                        </Button>
                        <Button
                          variant="ghost" size="sm"
                          onClick={() => toggleBan(u.id, u.status)}
                          className={u.status === "BANNED" ? "text-green-600" : "text-red-600"}
                        >
                          {u.status === "BANNED" ? "Unban" : "Ban"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Modal open={!!showBalance} onClose={() => setShowBalance(null)} title={`Add balance - ${showBalance?.username}`}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Current balance: {formatCurrency(showBalance?.balance || 0)}</p>
          <Input label="Amount ($)" type="number" step="0.01" value={balanceAmount} onChange={(e) => setBalanceAmount(e.target.value)} placeholder="Enter amount (use negative to deduct)" />
          <Button onClick={addBalance} className="w-full">Add Balance</Button>
        </div>
      </Modal>
    </div>
  );
}
