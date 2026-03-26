"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  Package,
  QrCode,
  Loader2,
  Plus,
  User,
  Navigation,
  AlertCircle,
} from "lucide-react";

interface LogisticsCompany {
  id: string;
  name: string;
  phone: string;
  company: string | null;
  vehicleType: string | null;
  isAvailable: boolean;
}

interface Delivery {
  id: string;
  status: string;
  pickupLocation: string;
  dropLocation: string;
  qrCode: string | null;
  manualAuthUsed: boolean;
  createdAt: string;
  driver: LogisticsCompany | null;
  transaction: {
    id: string;
    listing?: { title: string };
  };
}

export default function LogisticsPage() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [companies, setCompanies] = useState<LogisticsCompany[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDelivery, setNewDelivery] = useState({
    transactionId: "",
    pickupLocation: "",
    dropLocation: "",
    driverId: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [companiesRes, deliveriesRes] = await Promise.all([
        fetch("/api/logistics"),
        fetch("/api/deliveries"),
      ]);

      if (companiesRes.ok) {
        setCompanies(await companiesRes.json());
      }

      if (deliveriesRes.ok) {
        setDeliveries(await deliveriesRes.json());
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDelivery = async () => {
    if (!newDelivery.pickupLocation || !newDelivery.dropLocation || !newDelivery.driverId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/deliveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDelivery),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create delivery");
      }

      toast({
        title: "Success",
        description: "Delivery created successfully",
      });

      setIsCreateOpen(false);
      setNewDelivery({
        transactionId: "",
        pickupLocation: "",
        dropLocation: "",
        driverId: "",
      });
      fetchData();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create delivery",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-500 text-white";
      case "PICKED_UP":
        return "bg-primary text-primary-foreground";
      case "IN_TRANSIT":
        return "bg-blue-500 text-white";
      case "DELIVERED":
        return "bg-accent text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Pending Pickup";
      case "PICKED_UP":
        return "Picked Up";
      case "IN_TRANSIT":
        return "In Transit";
      case "DELIVERED":
        return "Delivered";
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Logistics</h1>
              <p className="text-muted-foreground">
                Manage deliveries and track shipments
              </p>
            </div>

            {isAuthenticated && (
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    New Delivery
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Create New Delivery</DialogTitle>
                    <DialogDescription>
                      Set up a delivery for your transaction
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Pickup Location *</Label>
                      <Textarea
                        placeholder="Enter pickup address..."
                        value={newDelivery.pickupLocation}
                        onChange={(e) =>
                          setNewDelivery({ ...newDelivery, pickupLocation: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Drop-off Location *</Label>
                      <Textarea
                        placeholder="Enter delivery address..."
                        value={newDelivery.dropLocation}
                        onChange={(e) =>
                          setNewDelivery({ ...newDelivery, dropLocation: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Select Driver *</Label>
                      <Select
                        value={newDelivery.driverId}
                        onValueChange={(value) =>
                          setNewDelivery({ ...newDelivery, driverId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a driver" />
                        </SelectTrigger>
                        <SelectContent>
                          {companies
                            .filter((c) => c.isAvailable)
                            .map((company) => (
                              <SelectItem key={company.id} value={company.id}>
                                {company.name} - {company.company || "Independent"}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={handleCreateDelivery}
                      disabled={isCreating}
                    >
                      {isCreating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        "Create Delivery"
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Available Drivers
                </CardTitle>
                <Truck className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {companies.filter((c) => c.isAvailable).length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Pickups
                </CardTitle>
                <Clock className="h-5 w-5 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {deliveries.filter((d) => d.status === "PENDING").length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  In Transit
                </CardTitle>
                <Navigation className="h-5 w-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {deliveries.filter((d) => d.status === "IN_TRANSIT").length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Delivered
                </CardTitle>
                <CheckCircle className="h-5 w-5 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {deliveries.filter((d) => d.status === "DELIVERED").length}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Available Drivers */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Available Drivers</CardTitle>
                <CardDescription>Logistics partners ready for delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {companies.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      No drivers available
                    </div>
                  ) : (
                    companies.map((company) => (
                      <div
                        key={company.id}
                        className="flex items-center gap-3 p-3 rounded-lg border"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{company.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {company.company || "Independent Driver"}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {company.phone}
                          </div>
                        </div>
                        <Badge
                          className={
                            company.isAvailable
                              ? "bg-accent text-accent-foreground"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {company.isAvailable ? "Available" : "Busy"}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Deliveries */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Active Deliveries</CardTitle>
                <CardDescription>Track your shipments</CardDescription>
              </CardHeader>
              <CardContent>
                {deliveries.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No deliveries yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {deliveries.map((delivery) => (
                      <div
                        key={delivery.id}
                        className="p-4 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedDelivery(delivery)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <Badge className={getStatusColor(delivery.status)}>
                              {getStatusLabel(delivery.status)}
                            </Badge>
                            {delivery.manualAuthUsed && (
                              <Badge variant="destructive" className="ml-2">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Manual Auth
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(delivery.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                              <MapPin className="h-3 w-3" />
                              Pickup
                            </div>
                            <p className="text-sm line-clamp-1">{delivery.pickupLocation}</p>
                          </div>
                          <div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                              <Navigation className="h-3 w-3" />
                              Drop-off
                            </div>
                            <p className="text-sm line-clamp-1">{delivery.dropLocation}</p>
                          </div>
                        </div>

                        {delivery.driver && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm">
                              <span className="text-muted-foreground">Driver:</span>{" "}
                              {delivery.driver.name}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Delivery Detail Dialog */}
          <Dialog open={!!selectedDelivery} onOpenChange={() => setSelectedDelivery(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-primary" />
                  Delivery Details
                </DialogTitle>
                <DialogDescription>
                  Track and manage this delivery
                </DialogDescription>
              </DialogHeader>

              {selectedDelivery && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(selectedDelivery.status)}>
                      {getStatusLabel(selectedDelivery.status)}
                    </Badge>
                    {selectedDelivery.manualAuthUsed && (
                      <Badge variant="destructive">
                        Manual authentication was used
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <MapPin className="h-3 w-3" />
                        Pickup Location
                      </div>
                      <p className="text-sm">{selectedDelivery.pickupLocation}</p>
                    </div>

                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Navigation className="h-3 w-3" />
                        Drop-off Location
                      </div>
                      <p className="text-sm">{selectedDelivery.dropLocation}</p>
                    </div>
                  </div>

                  {selectedDelivery.driver && (
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Assigned Driver</p>
                      <p className="font-medium">{selectedDelivery.driver.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedDelivery.driver.phone}
                      </p>
                    </div>
                  )}

                  {selectedDelivery.qrCode && (
                    <div className="text-center p-4 border rounded-lg">
                      <QrCode className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Scan this QR code to confirm delivery
                      </p>
                      <p className="font-mono text-xs bg-muted p-2 rounded">
                        {selectedDelivery.qrCode}
                      </p>
                    </div>
                  )}

                  <div className="text-center text-sm text-muted-foreground">
                    Created: {new Date(selectedDelivery.createdAt).toLocaleString()}
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </main>
      <Footer />
    </div>
  );
}
