"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
import { HeadphonesIcon, Plus, MessageSquare } from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  messages: { id: string; message: string; user: { username: string; role: string }; createdAt: string }[];
}

export default function TicketsPage() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showTicket, setShowTicket] = useState<Ticket | null>(null);
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [replyMessage, setReplyMessage] = useState("");

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (error) { console.error("Failed to fetch tickets"); }
    finally { setLoading(false); }
  };

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: newSubject, message: newMessage }),
      });
      if (res.ok) {
        toast("Ticket created!", "success");
        setShowCreate(false);
        setNewSubject("");
        setNewMessage("");
        fetchTickets();
      } else {
        toast("Failed to create ticket", "error");
      }
    } catch { toast("Something went wrong", "error"); }
  };

  const sendReply = async () => {
    if (!showTicket || !replyMessage.trim()) return;
    try {
      const res = await fetch(`/api/tickets/${showTicket.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyMessage }),
      });
      if (res.ok) {
        toast("Reply sent", "success");
        setReplyMessage("");
        fetchTickets();
        const updated = await res.json();
        setShowTicket(updated);
      }
    } catch { toast("Failed to send reply", "error"); }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "OPEN": return "warning";
      case "ANSWERED": return "success";
      case "CUSTOMER_REPLY": return "info";
      case "CLOSED": return "default";
      default: return "default";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
          <p className="text-gray-500 mt-1">Get help from our support team</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} className="mr-2" /> New Ticket
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : tickets.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {tickets.map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => setShowTicket(ticket)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare size={18} className="text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{ticket.subject}</p>
                      <p className="text-xs text-gray-500">{formatDate(ticket.createdAt)}</p>
                    </div>
                  </div>
                  <Badge variant={statusBadge(ticket.status) as any}>{ticket.status.replace("_", " ")}</Badge>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <HeadphonesIcon size={48} className="mx-auto mb-3 text-gray-300" />
              <p className="font-medium">No tickets yet</p>
              <p className="text-sm mt-1">Create a ticket if you need help</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Ticket Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Support Ticket">
        <form onSubmit={createTicket} className="space-y-4">
          <Input label="Subject" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} required placeholder="Brief description of your issue" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm min-h-[120px]"
              placeholder="Describe your issue in detail..."
              required
            />
          </div>
          <Button type="submit" className="w-full">Submit Ticket</Button>
        </form>
      </Modal>

      {/* View Ticket Modal */}
      <Modal open={!!showTicket} onClose={() => setShowTicket(null)} title={showTicket?.subject || ""} className="max-w-2xl">
        {showTicket && (
          <div className="space-y-4">
            <div className="max-h-[400px] overflow-y-auto space-y-3">
              {showTicket.messages?.map((msg) => (
                <div key={msg.id} className={`p-3 rounded-lg ${msg.user.role === "ADMIN" ? "bg-blue-50 border border-blue-100" : "bg-gray-50 border border-gray-100"}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{msg.user.username} {msg.user.role === "ADMIN" && <Badge variant="info" className="ml-1">Staff</Badge>}</span>
                    <span className="text-xs text-gray-500">{formatDate(msg.createdAt)}</span>
                  </div>
                  <p className="text-sm text-gray-700">{msg.message}</p>
                </div>
              ))}
            </div>
            {showTicket.status !== "CLOSED" && (
              <div className="flex gap-2 pt-3 border-t">
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[60px]"
                  placeholder="Type your reply..."
                />
                <Button onClick={sendReply} disabled={!replyMessage.trim()}>Send</Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
