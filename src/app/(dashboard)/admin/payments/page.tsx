"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CreditCard } from "lucide-react";

export default function AdminPaymentsPage() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTransactions(); }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/admin/payments");
      if (res.ok) setTransactions(await res.json());
    } catch (e) {} finally { setLoading(false); }
  };

  const approvePayment = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/payments/${id}/approve`, { method: "POST" });
      if (res.ok) { toast("Payment approved", "success"); fetchTransactions(); }
      else toast("Failed", "error");
    } catch { toast("Error", "error"); }
  };

  const rejectPayment = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/payments/${id}/reject`, { method: "POST" });
      if (res.ok) { toast("Payment rejected", "success"); fetchTransactions(); }
      else toast("Failed", "error");
    } catch { toast("Error", "error"); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Manage Payments</h1>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50/50">
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Method</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-gray-50">
                      <td className="py-3 px-4 font-mono text-xs">{tx.id.slice(0,8)}</td>
                      <td className="py-3 px-4">{tx.user?.username}</td>
                      <td className="py-3 px-4 font-medium text-green-600">{formatCurrency(tx.amount)}</td>
                      <td className="py-3 px-4">{tx.paymentMethod || "-"}</td>
                      <td className="py-3 px-4"><Badge variant={tx.status === "COMPLETED" ? "success" : tx.status === "PENDING" ? "warning" : "danger"}>{tx.status}</Badge></td>
                      <td className="py-3 px-4 text-xs text-gray-500">{formatDate(tx.createdAt)}</td>
                      <td className="py-3 px-4">
                        {tx.status === "PENDING" && (
                          <div className="flex gap-1">
                            <Button size="sm" onClick={() => approvePayment(tx.id)}>Approve</Button>
                            <Button size="sm" variant="destructive" onClick={() => rejectPayment(tx.id)}>Reject</Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <CreditCard size={40} className="mx-auto mb-2 text-gray-300" />
              <p>No payment transactions</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
