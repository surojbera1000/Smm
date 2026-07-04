"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";
import { CreditCard, Wallet, Bitcoin, Building } from "lucide-react";

const paymentMethods = [
  { id: "stripe", name: "Credit/Debit Card", icon: CreditCard, min: 5 },
  { id: "paypal", name: "PayPal", icon: Wallet, min: 5 },
  { id: "crypto", name: "Cryptocurrency", icon: Bitcoin, min: 10 },
  { id: "manual", name: "Bank Transfer", icon: Building, min: 25 },
];

const presetAmounts = [10, 25, 50, 100, 250, 500];

export default function AddFundsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [selectedMethod, setSelectedMethod] = useState("stripe");
  const [amount, setAmount] = useState("10");
  const [loading, setLoading] = useState(false);

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    const method = paymentMethods.find((m) => m.id === selectedMethod);

    if (!method || numAmount < method.min) {
      toast(`Minimum deposit for ${method?.name} is $${method?.min}`, "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numAmount, method: selectedMethod }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.url) {
          window.location.href = data.url;
        } else {
          toast(data.message || "Payment initiated!", "success");
        }
      } else {
        toast(data.error || "Failed to process payment", "error");
      }
    } catch (error) {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add Funds</h1>
        <p className="text-gray-500 mt-1">Add balance to your account</p>
      </div>

      {/* Current Balance */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <Wallet size={24} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Balance</p>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(session?.user?.balance || 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                      selectedMethod === method.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={selectedMethod === method.id ? "text-blue-600" : "text-gray-400"}
                    />
                    <div className="text-left">
                      <p className={`text-sm font-medium ${selectedMethod === method.id ? "text-blue-900" : "text-gray-700"}`}>
                        {method.name}
                      </p>
                      <p className="text-xs text-gray-500">Min: ${method.min}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Amount */}
        <Card>
          <CardHeader>
            <CardTitle>Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddFunds} className="space-y-4">
              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`py-2.5 rounded-lg border text-sm font-medium transition ${
                      amount === String(preset)
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              {/* Custom Amount */}
              <Input
                label="Custom Amount ($)"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={paymentMethods.find((m) => m.id === selectedMethod)?.min || 5}
                step="0.01"
                placeholder="Enter amount"
                required
              />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Processing..." : `Add ${formatCurrency(parseFloat(amount) || 0)}`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
