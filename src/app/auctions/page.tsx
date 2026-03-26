"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Search,
  Plus,
  Gavel,
  Clock,
  Loader2,
  TrendingUp,
  Users,
  Calendar,
} from "lucide-react";

interface Auction {
  id: string;
  title: string;
  description: string;
  startingBid: number;
  currentBid: number;
  endTime: string;
  status: string;
  images: string | null;
  createdAt: string;
  creator: {
    id: string;
    name: string | null;
  };
  bids: Array<{
    amount: number;
    bidder: {
      name: string | null;
    };
  }>;
  _count: {
    bids: number;
  };
}

export default function AuctionsPage() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newAuction, setNewAuction] = useState({
    title: "",
    description: "",
    startingBid: "",
    endTime: "",
  });

  const fetchAuctions = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);

      const response = await fetch(`/api/auctions?${params.toString()}`);
      const data = await response.json();

      if (response.ok) {
        setAuctions(data.auctions);
      }
    } catch (error) {
      console.error("Error fetching auctions:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load auctions",
      });
    } finally {
      setIsLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    fetchAuctions();
    // Set up polling for real-time updates
    const interval = setInterval(fetchAuctions, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [fetchAuctions]);

  const handleCreateAuction = async () => {
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please login to create an auction",
      });
      return;
    }

    if (!newAuction.title || !newAuction.description || !newAuction.startingBid || !newAuction.endTime) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/auctions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAuction),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create auction");
      }

      toast({
        title: "Success",
        description: "Auction created successfully",
      });

      setIsCreateOpen(false);
      setNewAuction({
        title: "",
        description: "",
        startingBid: "",
        endTime: "",
      });
      fetchAuctions();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create auction",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const getTimeRemaining = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;

    if (diff <= 0) return "Ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const isEndingSoon = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    return diff > 0 && diff < 1000 * 60 * 60; // Less than 1 hour
  };

  // Minimum datetime for the input (current time)
  const minDateTime = new Date().toISOString().slice(0, 16);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Auctions</h1>
              <p className="text-muted-foreground">
                Participate in live auctions and bid on items
              </p>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Auction
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create New Auction</DialogTitle>
                  <DialogDescription>
                    Set up an auction for others to bid on
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      placeholder="What are you auctioning?"
                      value={newAuction.title}
                      onChange={(e) =>
                        setNewAuction({ ...newAuction, title: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your item in detail..."
                      rows={3}
                      value={newAuction.description}
                      onChange={(e) =>
                        setNewAuction({ ...newAuction, description: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startingBid">Starting Bid ($) *</Label>
                      <Input
                        id="startingBid"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="0.00"
                        value={newAuction.startingBid}
                        onChange={(e) =>
                          setNewAuction({ ...newAuction, startingBid: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="endTime">End Time *</Label>
                      <Input
                        id="endTime"
                        type="datetime-local"
                        min={minDateTime}
                        value={newAuction.endTime}
                        onChange={(e) =>
                          setNewAuction({ ...newAuction, endTime: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={handleCreateAuction}
                    disabled={isCreating}
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Auction"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search auctions..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Auctions Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : auctions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Gavel className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No auctions found</p>
                <Button
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => setIsCreateOpen(true)}
                >
                  Create the first auction
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {auctions.map((auction) => (
                <Link key={auction.id} href={`/auctions/${auction.id}`}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                    <div className="aspect-square bg-muted relative overflow-hidden rounded-t-lg">
                      {auction.images ? (
                        <Image
                          src={JSON.parse(auction.images)[0]}
                          alt={auction.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Gavel className="h-16 w-16 text-muted-foreground/30" />
                        </div>
                      )}
                      {/* Time Badge */}
                      <div
                        className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                          isEndingSoon(auction.endTime)
                            ? "bg-destructive text-destructive-foreground animate-pulse"
                            : "bg-background/80 text-foreground"
                        }`}
                      >
                        <Clock className="h-3 w-3 inline mr-1" />
                        {getTimeRemaining(auction.endTime)}
                      </div>
                    </div>
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-lg line-clamp-1">
                        {auction.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {auction.description}
                      </p>

                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Current Bid</p>
                          <p className="text-xl font-bold text-primary">
                            ${auction.currentBid.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Starting</p>
                          <p className="text-sm font-medium">
                            ${auction.startingBid.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {auction._count.bids} bids
                        </div>
                        {auction.bids[0] && (
                          <span>Highest: {auction.bids[0].bidder.name || "Anonymous"}</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
