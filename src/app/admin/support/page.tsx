"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore } from "@/lib/store/auth-store";
import { useToast } from "@/hooks/use-toast";
import {
  MessageSquare,
  Clock,
  Loader2,
  Shield,
  TrendingUp,
  Eye,
  AlertTriangle,
  Send,
  User,
  CheckCircle,
} from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: string;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string };
  assignee?: { id: string; name: string | null; email: string } | null;
}

interface Admin {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

export default function AdminSupportPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { admin, isAuthenticated } = useAdminStore();
  const [isLoading, setIsLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [supportTeam, setSupportTeam] = useState<Admin[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [response, setResponse] = useState("");
  const [isResponding, setIsResponding] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/admin/login");
      return;
    }
    fetchData();
  }, [isAuthenticated, router]);

  const fetchData = async () => {
    try {
      const [ticketsRes, teamRes] = await Promise.all([
        fetch("/api/admin/tickets"),
        fetch("/api/admin/support-team"),
      ]);

      if (ticketsRes.ok) {
        const ticketsData = await ticketsRes.json();
        setTickets(ticketsData);
      }

      if (teamRes.ok) {
        setSupportTeam(await teamRes.json());
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async (ticketId: string, adminId: string) => {
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId }),
      });

      if (!response.ok) {
        throw new Error("Failed to assign ticket");
      }

      toast({
        title: "Success",
        description: "Ticket assigned successfully",
      });

      fetchData();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to assign ticket",
      });
    }
  };

  const handleRespond = async () => {
    if (!selectedTicket || !response.trim()) return;

    setIsResponding(true);
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: response }),
      });

      if (!res.ok) {
        throw new Error("Failed to send response");
      }

      toast({
        title: "Success",
        description: "Response sent successfully",
      });

      setResponse("");
      fetchData();
      setSelectedTicket(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send response",
      });
    } finally {
      setIsResponding(false);
    }
  };

  const handleUpdateStatus = async (ticketId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/tickets/${ticketId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      toast({
        title: "Success",
        description: "Status updated successfully",
      });

      fetchData();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update status",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-yellow-500 text-white";
      case "IN_PROGRESS":
        return "bg-primary text-primary-foreground";
      case "RESOLVED":
        return "bg-accent text-accent-foreground";
      case "CLOSED":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const openTickets = tickets.filter((t) => t.status === "OPEN").length;
  const inProgressTickets = tickets.filter((t) => t.status === "IN_PROGRESS").length;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-background border-r shadow-lg z-40">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Banterswap Admin</span>
          </Link>
        </div>

        <nav className="px-4 space-y-2">
          <Link href="/admin/dashboard">
            <Button variant="ghost" className="w-full justify-start">
              <TrendingUp className="h-4 w-4 mr-3" />
              Dashboard
            </Button>
          </Link>
          <Link href="/admin/analytics">
            <Button variant="ghost" className="w-full justify-start">
              <Eye className="h-4 w-4 mr-3" />
              Analytics
            </Button>
          </Link>
          <Link href="/admin/support">
            <Button variant="ghost" className="w-full justify-start bg-muted">
              <MessageSquare className="h-4 w-4 mr-3" />
              Support Tickets
            </Button>
          </Link>
          <Link href="/admin/errors">
            <Button variant="ghost" className="w-full justify-start">
              <AlertTriangle className="h-4 w-4 mr-3" />
              Error Logs
            </Button>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Support Center</h1>
          <p className="text-muted-foreground">Manage user support tickets</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Open Tickets
              </CardTitle>
              <MessageSquare className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{openTickets}</div>
            </CardContent>
          </Card>

          <Card className="border-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                In Progress
              </CardTitle>
              <Clock className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{inProgressTickets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Support Team
              </CardTitle>
              <User className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{supportTeam.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Tickets
              </CardTitle>
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{tickets.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tickets List */}
        <Card>
          <CardHeader>
            <CardTitle>All Tickets</CardTitle>
            <CardDescription>Click on a ticket to view details and respond</CardDescription>
          </CardHeader>
          <CardContent>
            {tickets.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-accent mx-auto mb-4" />
                <p className="text-muted-foreground">No support tickets</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="p-4 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getStatusColor(ticket.status)}>
                            {ticket.status}
                          </Badge>
                          {ticket.assignee && (
                            <Badge variant="outline">
                              Assigned: {ticket.assignee.name || ticket.assignee.email}
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-semibold">{ticket.subject}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                          {ticket.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          From: {ticket.user.name || ticket.user.email}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground text-right">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ticket Detail Dialog */}
        <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Ticket Details
              </DialogTitle>
              <DialogDescription>
                View and respond to this support ticket
              </DialogDescription>
            </DialogHeader>

            {selectedTicket && (
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(selectedTicket.status)}>
                    {selectedTicket.status}
                  </Badge>
                  {selectedTicket.assignee && (
                    <Badge variant="outline">
                      Assigned: {selectedTicket.assignee.name || selectedTicket.assignee.email}
                    </Badge>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold mb-1">Subject</h4>
                  <p className="text-sm bg-muted p-3 rounded-lg">{selectedTicket.subject}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-1">Message</h4>
                  <p className="text-sm bg-muted p-3 rounded-lg">{selectedTicket.message}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Assign to Support Team</Label>
                    <Select
                      onValueChange={(value) => handleAssign(selectedTicket.id, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team member" />
                      </SelectTrigger>
                      <SelectContent>
                        {supportTeam.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name || member.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Update Status</Label>
                    <Select
                      onValueChange={(value) => handleUpdateStatus(selectedTicket.id, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="RESOLVED">Resolved</SelectItem>
                        <SelectItem value="CLOSED">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Your Response</Label>
                  <Textarea
                    placeholder="Type your response to the user..."
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="flex justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    From: {selectedTicket.user.name || selectedTicket.user.email}
                  </p>
                  <Button
                    className="bg-primary hover:bg-primary/90"
                    onClick={handleRespond}
                    disabled={isResponding || !response.trim()}
                  >
                    {isResponding ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Response
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
