"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Package,
  MapPin,
  Clock,
  Loader2,
  ArrowLeft,
  MessageSquare,
  User,
  Tag,
  AlertCircle,
} from "lucide-react";

interface Listing {
  id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  images: string | null;
  barterFor: string | null;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    avatar: string | null;
    location: string | null;
    createdAt: string;
  };
}

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [params.id]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${params.id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch listing");
      }

      setListing(data.listing);
    } catch (error) {
      console.error("Error fetching listing:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load listing",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please login to send a message",
      });
      return;
    }

    if (!message.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a message",
      });
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: listing?.user.id,
          content: message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      toast({
        title: "Success",
        description: "Message sent successfully",
      });

      setMessage("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleInitiateExchange = async () => {
    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please login to initiate exchange",
      });
      return;
    }

    toast({
      title: "Coming Soon",
      description: "Exchange initiation feature will be available soon",
    });
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "NEW":
        return "bg-accent text-accent-foreground";
      case "LIKE_NEW":
        return "bg-primary/80 text-primary-foreground";
      case "GOOD":
        return "bg-primary/60 text-primary-foreground";
      case "FAIR":
        return "bg-yellow-500 text-white";
      case "POOR":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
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

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Listing not found</p>
              <p className="text-muted-foreground mb-4">
                This listing may have been removed or doesn&apos;t exist
              </p>
              <Link href="/marketplace">
                <Button className="bg-primary hover:bg-primary/90">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const isOwner = user?.id === listing.user.id;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link href="/marketplace">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Marketplace
            </Button>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image */}
              <Card className="overflow-hidden">
                <div className="aspect-video bg-muted relative">
                  {listing.images ? (
                    <Image
                      src={JSON.parse(listing.images)[0]}
                      alt={listing.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="h-24 w-24 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
              </Card>

              {/* Details */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl">{listing.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getConditionColor(listing.condition)}>
                          {listing.condition.replace("_", " ")}
                        </Badge>
                        <Badge variant="outline">{listing.category}</Badge>
                        <Badge
                          variant={listing.status === "ACTIVE" ? "default" : "secondary"}
                        >
                          {listing.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {listing.description}
                  </p>

                  {listing.barterFor && (
                    <>
                      <Separator className="my-4" />
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-primary" />
                        <span className="font-medium">Looking for:</span>
                        <span className="text-muted-foreground">{listing.barterFor}</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Contact Seller */}
              {!isOwner && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Contact Seller
                    </CardTitle>
                    <CardDescription>
                      Send a message to discuss this listing
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="message">Your Message</Label>
                      <Textarea
                        id="message"
                        placeholder="I'm interested in this item..."
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="bg-primary hover:bg-primary/90"
                        onClick={handleSendMessage}
                        disabled={isSending}
                      >
                        {isSending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Send Message
                          </>
                        )}
                      </Button>
                      <Button
                        className="bg-accent hover:bg-accent/90"
                        onClick={handleInitiateExchange}
                      >
                        Initiate Exchange
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Seller Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Seller Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={listing.user.avatar || undefined} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {listing.user.name?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{listing.user.name || "Anonymous"}</p>
                      <p className="text-sm text-muted-foreground">
                        Member since {new Date(listing.user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3 text-sm">
                    {listing.user.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {listing.user.location}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Listed {new Date(listing.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions for Owner */}
              {isOwner && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Manage Listing</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button className="w-full" variant="outline">
                      Edit Listing
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => {
                        toast({
                          title: "Mark as Sold",
                          description: "This feature will be available soon",
                        });
                      }}
                    >
                      Mark as Sold
                    </Button>
                    <Button
                      className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      variant="outline"
                    >
                      Delete Listing
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Safety Tips */}
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-primary" />
                    Safety Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2 text-muted-foreground">
                  <p>• Meet in public places for exchanges</p>
                  <p>• Verify item condition before trading</p>
                  <p>• Use QR code verification for secure transactions</p>
                  <p>• Report suspicious activity to admin</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
