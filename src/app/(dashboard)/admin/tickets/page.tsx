"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
import { HeadphonesIcon } from "lucide-react";

export default function AdminTicketsPage() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [reply, setReply] = useState("");

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/admin/tickets");
      if (res.ok) setTickets(await res.json());
    } catch (e) {} finally { setLoading(false); }
  };

  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    try {
      const res = await fetch(`/api/tickets/${selected.id}/reply`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply }),
      });
      if (res.ok) {
        toast("Reply sent", "success");
        setReply("");
        fetchTickets();
        setSelected(await res.json());
      }
    } catch { toast("Error", "error"); }
  };

  const closeTicket = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/tickets/${id}/close`, { method: "POST" });
      if (res.ok) { toast("Ticket closed", "success"); fetchTickets(); setSelected(null); }
    } catch { toast("Error", "error"); }
  };

  const statusBadge = (s: string) => {
    const m: any = { OPEN: "warning", ANSWERED: "success", CUSTOMER_REPLY: "info", CLOSED: "default" };
    return m[s] || "default";
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : tickets.length > 0 ? (
            <div className="divide-y">
              {tickets.map((t) => (
                <button key={t.id} onClick={() => setSelected(t)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 text-left">
                  <div>
                    <p className="font-medium text-gray-900">{t.subject}</p>
                    <p className="text-xs text-gray-500">{t.user?.username} - {formatDate(t.createdAt)}</p>
                  </div>
                  <Badge variant={statusBadge(t.status) as any}>{t.status.replace("_"," ")}</Badge>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <HeadphonesIcon size={40} className="mx-auto mb-2 text-gray-300" />
              <p>No tickets</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.subject} className="max-w-2xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant={statusBadge(selected.status) as any}>{selected.status.replace("_"," ")}</Badge>
              {selected.status !== "CLOSED" && (
                <Button variant="outline" size="sm" onClick={() => closeTicket(selected.id)}>Close Ticket</Button>
              )}
            </div>
            <div className="max-h-[350px] overflow-y-auto space-y-3">
              {selected.messages?.map((m: any) => (
                <div key={m.id} className={`p-3 rounded-lg ${m.user.role === "ADMIN" ? "bg-blue-50 border border-blue-100" : "bg-gray-50"}`}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs font-medium">{m.user.username} {m.user.role === "ADMIN" && "(Staff)"}</span>
                    <span className="text-xs text-gray-500">{formatDate(m.createdAt)}</span>
                  </div>
                  <p className="text-sm">{m.message}</p>
                </div>
              ))}
            </div>
            {selected.status !== "CLOSED" && (
              <div className="flex gap-2 pt-3 border-t">
                <textarea value={reply} onChange={(e) => setReply(e.target.value)} className="flex-1 px-3 py-2 border rounded-lg text-sm min-h-[60px] focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Type reply..." />
                <Button onClick={sendReply} disabled={!reply.trim()}>Send</Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
