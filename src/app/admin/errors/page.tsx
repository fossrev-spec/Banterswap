"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminStore } from "@/lib/store/auth-store";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  Shield,
  TrendingUp,
  MessageSquare,
  Eye,
  Bug,
  RefreshCw,
} from "lucide-react";

interface ErrorLog {
  id: string;
  type: string;
  message: string;
  stack: string | null;
  resolved: boolean;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
  resolver?: { name: string | null; email: string };
}

const errorSolutions: Record<string, string> = {
  "QR_SCAN_FAILED": "Try using manual authentication. Check camera permissions.",
  "TRANSACTION_TIMEOUT": "Increase timeout threshold. Check network connectivity.",
  "DATABASE_ERROR": "Check database connection. Run migrations if needed.",
  "AUTH_FAILED": "Verify credentials. Check token expiration.",
  "WEBSOCKET_DISCONNECT": "Restart WebSocket service. Check port availability.",
  "FILE_UPLOAD_ERROR": "Check file size limits. Verify storage permissions.",
};

export default function AdminErrorsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { admin, isAuthenticated } = useAdminStore();
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<ErrorLog[]>([]);
  const [selectedError, setSelectedError] = useState<ErrorLog | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/admin/login");
      return;
    }
    fetchErrors();
  }, [isAuthenticated, router]);

  const fetchErrors = async () => {
    try {
      const response = await fetch("/api/admin/errors");
      if (response.ok) {
        setErrors(await response.json());
      }
    } catch (error) {
      console.error("Error fetching errors:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolve = async (errorId: string) => {
    setIsResolving(true);
    try {
      const response = await fetch(`/api/admin/errors/${errorId}/resolve`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to resolve error");
      }

      toast({
        title: "Success",
        description: "Error marked as resolved",
      });

      fetchErrors();
      setSelectedError(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to resolve error",
      });
    } finally {
      setIsResolving(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "QR_SCAN_FAILED":
        return "bg-yellow-500 text-white";
      case "DATABASE_ERROR":
        return "bg-destructive text-destructive-foreground";
      case "AUTH_FAILED":
        return "bg-orange-500 text-white";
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

  const unresolvedCount = errors.filter((e) => !e.resolved).length;
  const resolvedCount = errors.filter((e) => e.resolved).length;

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
            <Button variant="ghost" className="w-full justify-start">
              <MessageSquare className="h-4 w-4 mr-3" />
              Support Tickets
            </Button>
          </Link>
          <Link href="/admin/errors">
            <Button variant="ghost" className="w-full justify-start bg-muted">
              <AlertTriangle className="h-4 w-4 mr-3" />
              Error Logs
            </Button>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Error Logs</h1>
          <p className="text-muted-foreground">Track and resolve platform errors</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-destructive">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Unresolved Errors
              </CardTitle>
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{unresolvedCount}</div>
            </CardContent>
          </Card>

          <Card className="border-accent">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Resolved Errors
              </CardTitle>
              <CheckCircle className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{resolvedCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Errors
              </CardTitle>
              <Bug className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{errors.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Error List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Error Reports</CardTitle>
                <CardDescription>All logged errors from the platform</CardDescription>
              </div>
              <Button variant="outline" onClick={fetchErrors}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {errors.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-accent mx-auto mb-4" />
                <p className="text-muted-foreground">No errors logged</p>
              </div>
            ) : (
              <div className="space-y-4">
                {errors.map((error) => (
                  <div
                    key={error.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      error.resolved
                        ? "bg-muted/50 border-muted"
                        : "border-destructive/50 hover:border-destructive"
                    }`}
                    onClick={() => setSelectedError(error)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getTypeColor(error.type)}>
                            {error.type}
                          </Badge>
                          {error.resolved ? (
                            <Badge className="bg-accent text-accent-foreground">
                              Resolved
                            </Badge>
                          ) : (
                            <Badge variant="destructive">Unresolved</Badge>
                          )}
                        </div>
                        <p className="font-medium">{error.message}</p>
                        {error.resolved && error.resolver && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Resolved by {error.resolver.name || error.resolver.email}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {new Date(error.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Detail Dialog */}
        <Dialog open={!!selectedError} onOpenChange={() => setSelectedError(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Error Details
              </DialogTitle>
              <DialogDescription>
                View error details and suggested solution
              </DialogDescription>
            </DialogHeader>

            {selectedError && (
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-2">
                  <Badge className={getTypeColor(selectedError.type)}>
                    {selectedError.type}
                  </Badge>
                  {selectedError.resolved ? (
                    <Badge className="bg-accent text-accent-foreground">Resolved</Badge>
                  ) : (
                    <Badge variant="destructive">Unresolved</Badge>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold mb-1">Error Message</h4>
                  <p className="text-sm bg-muted p-3 rounded-lg">{selectedError.message}</p>
                </div>

                {selectedError.stack && (
                  <div>
                    <h4 className="font-semibold mb-1">Stack Trace</h4>
                    <Textarea
                      value={selectedError.stack}
                      readOnly
                      className="font-mono text-xs h-40"
                    />
                  </div>
                )}

                <div>
                  <h4 className="font-semibold mb-1">Suggested Solution</h4>
                  <p className="text-sm bg-accent/10 p-3 rounded-lg border border-accent/20">
                    {errorSolutions[selectedError.type] || 
                      "Review the error details and check system logs for more information."}
                  </p>
                </div>

                <div className="flex justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Logged: {new Date(selectedError.createdAt).toLocaleString()}
                  </p>
                  {!selectedError.resolved && (
                    <Button
                      className="bg-accent hover:bg-accent/90"
                      onClick={() => handleResolve(selectedError.id)}
                      disabled={isResolving}
                    >
                      {isResolving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Resolving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark as Resolved
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
