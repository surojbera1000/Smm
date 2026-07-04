"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Settings } from "lucide-react";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, string>>({
    site_name: "SMMPanel",
    site_description: "Best SMM Panel",
    currency: "USD",
    currency_symbol: "$",
    min_deposit: "5",
    stripe_enabled: "true",
    paypal_enabled: "false",
    crypto_enabled: "false",
    manual_enabled: "true",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        if (data && Object.keys(data).length > 0) setSettings(data);
      }
    } catch {}
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) toast("Settings saved!", "success");
      else toast("Failed to save", "error");
    } catch { toast("Error", "error"); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings size={18} className="text-blue-600" /> General
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-w-lg">
          <Input label="Site Name" value={settings.site_name} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} />
          <Input label="Site Description" value={settings.site_description} onChange={(e) => setSettings({ ...settings, site_description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Currency" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} />
            <Input label="Currency Symbol" value={settings.currency_symbol} onChange={(e) => setSettings({ ...settings, currency_symbol: e.target.value })} />
          </div>
          <Input label="Min Deposit ($)" type="number" value={settings.min_deposit} onChange={(e) => setSettings({ ...settings, min_deposit: e.target.value })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Payment Gateways</CardTitle></CardHeader>
        <CardContent className="space-y-3 max-w-lg">
          {[
            { key: "stripe_enabled", label: "Stripe (Credit Card)" },
            { key: "paypal_enabled", label: "PayPal" },
            { key: "crypto_enabled", label: "Cryptocurrency" },
            { key: "manual_enabled", label: "Manual / Bank Transfer" },
          ].map((gw) => (
            <label key={gw.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium">{gw.label}</span>
              <input
                type="checkbox"
                checked={settings[gw.key] === "true"}
                onChange={(e) => setSettings({ ...settings, [gw.key]: String(e.target.checked) })}
                className="rounded border-gray-300 text-blue-600 w-5 h-5"
              />
            </label>
          ))}
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={loading} className="w-full max-w-lg">
        {loading ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
