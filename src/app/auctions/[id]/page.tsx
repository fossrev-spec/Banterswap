"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Gavel,
  Clock,
  Loader2,
  ArrowLeft,
  TrendingUp,
  Users,
  AlertCircle,
  User,
  Calendar,
} from "lucide-react";

interface Bid {
  id: string;
  amount: number;
  createdAt: string;
  bidder: {
    id: string;
    name: string | null;
    avatar: string | null;
  };
}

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
    email: string;
    avatar: string | null;
    location: string | null;
  };
  bids: Bid[];
}

export default function AuctionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState("");
  const [isBidding, setIsBidding] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState("");
  const [progress, setProgress] = useState(0);

  const fetchAuction = useCallback(async () => {
    try {
      const response = await fetch(`/api/auctions/${params.id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch auction");
      }

      setAuction(data.auction);
      setBidAmount((data.auction.currentBid + 1).toFixed(2));
    } catch (error) {
      console.error("Error fetching auction:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load auction",
      });
    } finally {
      setIsLoading(false);
    }
  }, [params.id, toast]);

  useEffect(() => {
    fetchAuction();
    // Poll for updates every 10 seconds
    const interval = setInterval(fetchAuction, 10000);
    return () => clearInterval(interval);
  }, [fetchAuction]);

  // Update countdown timer
  useEffect(() => {
    if (!auction) return;

    const updateTimer = () => {
      const end = new Date(auction.endTime).getTime();
      const now = new Date().getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeRemaining("Auction Ended");
        setProgress(100);
        return;
      }

      const start = new Date(auction.createdAt).getTime();
      const total = end - start;
      const elapsed = now - start;
      setProgress(Math.min(100, (elapsed / total) * 100));

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeRemaining(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      } else {
        setTimeRemaining(`${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [auction]);

  const handlePlaceBid = async () => {
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please login to place a bid",
      });
      return;
    }

    if (!bidAmount || parseFloat(bidAmount) <= (auction?.currentBid || 0)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Bid must be higher than current bid",
      });
      return;
    }

    setIsBidding(true);
    try {
      const response = await fetch(`/api/auctions/${params.id}/bids`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: bidAmount }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to place bid");
      }

      toast({
        title: "Success",
        description: "Bid placed successfully!",
      });

      fetchAuction();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to place bid",
      });
    } finally {
      setIsBidding(false);
    }
  };

  const isEndingSoon = auction?.endTime
    ? new Date(auction.endTime).getTime() - new Date().getTime() < 1000 * 60 * 60
    : false;

  const isEnded = auction?.endTime
    ? new Date(auction.endTime).getTime() < new Date().getTime()
    : false;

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

  if (!auction) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Auction not found</p>
              <p className="text-muted-foreground mb-4">
                This auction may have been removed or doesn&apos;t exist
              </p>
              <Link href="/auctions">
                <Button className="bg-primary hover:bg-primary/90">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Auctions
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const isOwner = user?.id === auction.creator.id;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link href="/auctions">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Auctions
            </Button>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image */}
              <Card className="overflow-hidden">
                <div className="aspect-video bg-muted relative">
                  {auction.images ? (
                    <Image
                      src={JSON.parse(auction.images)[0]}
                      alt={auction.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gavel className="h-24 w-24 text-muted-foreground/30" />
                    </div>
                  )}
                  <Badge
                    className={`absolute top-4 right-4 ${
                      isEnded
                        ? "bg-destructive"
                        : isEndingSoon
                        ? "bg-destructive animate-pulse"
                        : "bg-primary"
                    }`}
                  >
                    {auction.status}
                  </Badge>
                </div>
              </Card>

              {/* Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{auction.title}</CardTitle>
                  <CardDescription>{auction.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Timer */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Time Remaining
                      </span>
                      <span
                        className={`text-lg font-bold ${
                          isEndingSoon || isEnded ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {timeRemaining}
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  {/* Bidding Stats */}
                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Starting Bid</p>
                      <p className="text-lg font-bold">${auction.startingBid.toFixed(2)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Current Bid</p>
                      <p className="text-2xl font-bold text-primary">
                        ${auction.currentBid.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Total Bids</p>
                      <p className="text-lg font-bold">{auction.bids.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Bid History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Bid History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {auction.bids.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      No bids yet. Be the first to bid!
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
                      {auction.bids.map((bid, index) => (
                        <div
                          key={bid.id}
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            index === 0 ? "bg-accent/10 border border-accent/20" : "bg-muted"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={bid.bidder.avatar || undefined} />
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {bid.bidder.name?.charAt(0).toUpperCase() || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">
                                {bid.bidder.name || "Anonymous"}
                                {index === 0 && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    Highest
                                  </Badge>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(bid.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-primary">
                            ${bid.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Place Bid */}
              {!isOwner && auction.status === "ACTIVE" && !isEnded && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Gavel className="h-5 w-5 text-primary" />
                      Place a Bid
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="bidAmount">Your Bid ($)</Label>
                      <Input
                        id="bidAmount"
                        type="number"
                        step="0.01"
                        min={auction.currentBid + 0.01}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Minimum: ${(auction.currentBid + 0.01).toFixed(2)}
                      </p>
                    </div>
                    <Button
                      className="w-full bg-primary hover:bg-primary/90"
                      onClick={handlePlaceBid}
                      disabled={isBidding}
                    >
                      {isBidding ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Placing Bid...
                        </>
                      ) : (
                        <>
                          <Gavel className="h-4 w-4 mr-2" />
                          Place Bid
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Seller Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Seller Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={auction.creator.avatar || undefined} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {auction.creator.name?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{auction.creator.name || "Anonymous"}</p>
                      <p className="text-sm text-muted-foreground">{auction.creator.email}</p>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3 text-sm">
                    {auction.creator.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        {auction.creator.location}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Created {new Date(auction.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Status Info */}
              {isEnded && (
                <Card className="bg-destructive/10 border-destructive/20">
                  <CardContent className="py-4">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertCircle className="h-5 w-5" />
                      <span className="font-medium">This auction has ended</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {isOwner && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Manage Auction</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button className="w-full" variant="outline">
                      Edit Auction
                    </Button>
                    <Button
                      className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      variant="outline"
                    >
                      Cancel Auction
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
