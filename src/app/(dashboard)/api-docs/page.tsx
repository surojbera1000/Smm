"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Copy } from "lucide-react";

export default function ApiDocsPage() {
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Documentation</h1>
        <p className="text-gray-500 mt-1">
          Integrate our services into your own platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code size={18} className="text-blue-600" />
            REST API v2
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Base URL</h3>
            <code className="block p-3 bg-gray-900 text-green-400 rounded-lg text-sm">
              {baseUrl}/api/v2
            </code>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Authentication</h3>
            <p className="text-sm text-gray-600 mb-2">
              All requests require an API key. Generate one from Settings.
              Include it in the request body as &quot;key&quot; parameter.
            </p>
          </div>

          {/* Services List */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b">
              <h4 className="font-medium text-gray-900">GET Services List</h4>
            </div>
            <div className="p-4">
              <code className="block p-3 bg-gray-900 text-green-400 rounded-lg text-sm whitespace-pre">
{`POST ${baseUrl}/api/v2
{
  "key": "YOUR_API_KEY",
  "action": "services"
}`}
              </code>
              <p className="text-sm text-gray-600 mt-3">
                Returns an array of all available services with their IDs, names, rates, and limits.
              </p>
            </div>
          </div>

          {/* Create Order */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b">
              <h4 className="font-medium text-gray-900">Create Order</h4>
            </div>
            <div className="p-4">
              <code className="block p-3 bg-gray-900 text-green-400 rounded-lg text-sm whitespace-pre">
{`POST ${baseUrl}/api/v2
{
  "key": "YOUR_API_KEY",
  "action": "add",
  "service": "SERVICE_ID",
  "link": "https://instagram.com/p/xxx",
  "quantity": 1000
}`}
              </code>
            </div>
          </div>

          {/* Order Status */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b">
              <h4 className="font-medium text-gray-900">Order Status</h4>
            </div>
            <div className="p-4">
              <code className="block p-3 bg-gray-900 text-green-400 rounded-lg text-sm whitespace-pre">
{`POST ${baseUrl}/api/v2
{
  "key": "YOUR_API_KEY",
  "action": "status",
  "order": "ORDER_ID"
}`}
              </code>
            </div>
          </div>

          {/* User Balance */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b">
              <h4 className="font-medium text-gray-900">Check Balance</h4>
            </div>
            <div className="p-4">
              <code className="block p-3 bg-gray-900 text-green-400 rounded-lg text-sm whitespace-pre">
{`POST ${baseUrl}/api/v2
{
  "key": "YOUR_API_KEY",
  "action": "balance"
}`}
              </code>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
