"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ShoppingCart, Info } from "lucide-react";
import { formatCurrency, calculateCharge } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface Service {
  id: string;
  name: string;
  description: string;
  rate: number;
  min: number;
  max: number;
  averageTime: string;
  dripfeed: boolean;
  refill: boolean;
  cancel: boolean;
}

export default function NewOrderPage() {
  const { data: session, update } = useSession();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [charge, setCharge] = useState(0);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchServices(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedService && quantity) {
      const q = parseInt(quantity);
      if (q >= selectedService.min && q <= selectedService.max) {
        setCharge(calculateCharge(selectedService.rate, q));
      } else {
        setCharge(0);
      }
    } else {
      setCharge(0);
    }
  }, [selectedService, quantity]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/services/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories");
    }
  };

  const fetchServices = async (categoryId: string) => {
    try {
      const res = await fetch(`/api/services?categoryId=${categoryId}`);
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (error) {
      console.error("Failed to fetch services");
    }
  };

  const handleServiceSelect = (serviceId: string) => {
    const service = services.find((s) => s.id === serviceId);
    setSelectedService(service || null);
    setQuantity(service ? String(service.min) : "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !link || !quantity) return;

    const q = parseInt(quantity);
    if (q < selectedService.min || q > selectedService.max) {
      toast(`Quantity must be between ${selectedService.min} and ${selectedService.max}`, "error");
      return;
    }

    if (charge > (session?.user?.balance || 0)) {
      toast("Insufficient balance. Please add funds.", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          link,
          quantity: q,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast("Order placed successfully!", "success");
        // Update session balance
        await update({ balance: (session?.user?.balance || 0) - charge });
        // Reset form
        setLink("");
        setQuantity(String(selectedService.min));
      } else {
        toast(data.error || "Failed to place order", "error");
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
        <h1 className="text-2xl font-bold text-gray-900">New Order</h1>
        <p className="text-gray-500 mt-1">Select a service and place your order</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Category Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setSelectedService(null);
                      setServices([]);
                    }}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm bg-white"
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Service Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Service
                  </label>
                  <select
                    value={selectedService?.id || ""}
                    onChange={(e) => handleServiceSelect(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm bg-white"
                    required
                    disabled={!selectedCategory}
                  >
                    <option value="">Select a service</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} - ${svc.rate}/1K
                      </option>
                    ))}
                  </select>
                </div>

                {/* Link Input */}
                <Input
                  label="Link"
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://instagram.com/username"
                  required
                />

                {/* Quantity Input */}
                <div>
                  <Input
                    label="Quantity"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder={selectedService ? `${selectedService.min} - ${selectedService.max}` : "Select a service first"}
                    min={selectedService?.min}
                    max={selectedService?.max}
                    required
                    disabled={!selectedService}
                  />
                  {selectedService && (
                    <p className="mt-1 text-xs text-gray-500">
                      Min: {selectedService.min.toLocaleString()} | Max: {selectedService.max.toLocaleString()}
                    </p>
                  )}
                </div>

                {/* Charge Display */}
                {charge > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-800">Total Charge:</span>
                      <span className="text-lg font-bold text-blue-900">{formatCurrency(charge)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-blue-600">Your Balance:</span>
                      <span className="text-sm text-blue-700">{formatCurrency(session?.user?.balance || 0)}</span>
                    </div>
                  </div>
                )}

                <Button type="submit" disabled={loading || !selectedService || !link || !quantity} className="w-full">
                  <ShoppingCart size={18} className="mr-2" />
                  {loading ? "Placing Order..." : "Place Order"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Service Info */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Info size={18} className="text-blue-600" />
                Service Info
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedService ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-500">Name</p>
                    <p className="font-medium">{selectedService.name}</p>
                  </div>
                  {selectedService.description && (
                    <div>
                      <p className="text-gray-500">Description</p>
                      <p className="text-gray-700">{selectedService.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-gray-500">Rate</p>
                      <p className="font-medium">${selectedService.rate}/1K</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Avg. Time</p>
                      <p className="font-medium">{selectedService.averageTime || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Min</p>
                      <p className="font-medium">{selectedService.min.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Max</p>
                      <p className="font-medium">{selectedService.max.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedService.refill && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Refill</span>
                    )}
                    {selectedService.cancel && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Cancel</span>
                    )}
                    {selectedService.dripfeed && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Drip-feed</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-sm text-center py-4">
                  Select a service to see details
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
