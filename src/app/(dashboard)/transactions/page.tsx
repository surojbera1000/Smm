"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Receipt, ChevronLeft, ChevronRight } from "lucide-react";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  paymentMethod: string | null;
  memo: string | null;
  createdAt: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?page=${page}&limit=20`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch transactions");
    } finally {
      setLoading(false);
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "DEPOSIT": return "success";
      case "CHARGE": return "info";
      case "REFUND": return "secondary";
      case "BONUS": return "warning";
      default: return "default";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "DEPOSIT": return "+ Deposit";
      case "CHARGE": return "- Charge";
      case "REFUND": return "+ Refund";
      case "BONUS": return "+ Bonus";
      case "MANUAL": return "Manual";
      default: return type;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
        <p className="text-gray-500 mt-1">All your financial activity</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : transactions.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">ID</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Balance Before</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Balance After</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Method</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono text-xs">{tx.id.slice(0, 8)}</td>
                        <td className="py-3 px-4">
                          <Badge variant={getTypeBadge(tx.type) as any}>{getTypeLabel(tx.type)}</Badge>
                        </td>
                        <td className={`py-3 px-4 font-medium ${tx.type === "CHARGE" ? "text-red-600" : "text-green-600"}`}>
                          {tx.type === "CHARGE" ? "-" : "+"}{formatCurrency(tx.amount)}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{formatCurrency(tx.balanceBefore)}</td>
                        <td className="py-3 px-4 text-gray-600">{formatCurrency(tx.balanceAfter)}</td>
                        <td className="py-3 px-4 text-gray-600">{tx.paymentMethod || "-"}</td>
                        <td className="py-3 px-4">
                          <Badge variant={tx.status === "COMPLETED" ? "success" : "warning"}>
                            {tx.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">{formatDate(tx.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between p-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
                    <ChevronLeft size={16} />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                    <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Receipt size={48} className="mx-auto mb-3 text-gray-300" />
              <p className="font-medium">No transactions yet</p>
              <p className="text-sm mt-1">Your transactions will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
