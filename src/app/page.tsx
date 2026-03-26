"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  ArrowRight,
  Package,
  Gavel,
  Briefcase,
  Truck,
  QrCode,
  MessageCircle,
  Shield,
  Users,
  Zap,
  Globe,
  TrendingUp,
} from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Package,
      title: "Marketplace",
      description: "List items for barter and find what you need from thousands of listings.",
      href: "/marketplace",
      color: "text-primary",
    },
    {
      icon: Gavel,
      title: "Auctions",
      description: "Participate in exciting auctions or create your own with real-time bidding.",
      href: "/auctions",
      color: "text-accent",
    },
    {
      icon: Briefcase,
      title: "Jobs & Services",
      description: "Find jobs, offer services, or hire skilled professionals in your area.",
      href: "/jobs",
      color: "text-primary",
    },
    {
      icon: Truck,
      title: "Logistics",
      description: "Connect with delivery partners to safely exchange your items.",
      href: "/logistics",
      color: "text-accent",
    },
    {
      icon: QrCode,
      title: "QR Verification",
      description: "Secure transactions with QR code verification and manual fallback.",
      href: "/qr-scanner",
      color: "text-primary",
    },
    {
      icon: MessageCircle,
      title: "Real-time Messaging",
      description: "Connect with other users instantly with our offline-capable messaging.",
      href: "/messages",
      color: "text-accent",
    },
  ];

  const stats = [
    { value: "50K+", label: "Active Users" },
    { value: "120K+", label: "Successful Trades" },
    { value: "500+", label: "Cities Covered" },
    { value: "98%", label: "Satisfaction Rate" },
  ];

  const howItWorks = [
    {
      step: 1,
      title: "Create an Account",
      description: "Sign up for free and set up your profile with your interests and location.",
    },
    {
      step: 2,
      title: "List or Browse",
      description: "List items you want to trade or browse thousands of available listings.",
    },
    {
      step: 3,
      title: "Connect & Negotiate",
      description: "Message other users, negotiate terms, and agree on a fair exchange.",
    },
    {
      step: 4,
      title: "Complete Transaction",
      description: "Use QR verification for secure exchange and leave reviews.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/95 to-primary/80 text-primary-foreground">
        <div className="container mx-auto px-4 py-20 lg:py-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                <Zap className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium">The Future of Barter Trading</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Trade Anything,{" "}
                <span className="text-accent">Anywhere</span>
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/80 max-w-lg">
                Banterswap is the modern barter exchange platform where you can list items,
                participate in auctions, find jobs, and connect with people worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground px-8">
                    Start Trading Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/marketplace">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 px-8"
                  >
                    Explore Marketplace
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative flex justify-center">
              <div className="relative w-72 h-72 md:w-96 md:h-96">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl" />
                <div className="relative w-full h-full rounded-3xl bg-white/10 backdrop-blur-sm shadow-2xl border-4 border-white/10 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 mx-auto mb-4 bg-accent/20 rounded-full flex items-center justify-center">
                      <Shield className="w-16 h-16 text-accent" />
                    </div>
                    <h3 className="text-2xl font-bold text-accent">Banterswap</h3>
                    <p className="text-primary-foreground/60 text-sm">Trade with Confidence</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              className="fill-background"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to <span className="text-primary">Trade</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Banterswap provides a comprehensive suite of tools to make barter trading
              easy, secure, and enjoyable.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Link key={index} href={feature.href}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 hover:border-primary/20">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center mb-4 ${feature.color}`}>
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How <span className="text-primary">Banterswap</span> Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Getting started is easy. Follow these simple steps to begin your barter journey.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((item, index) => (
              <div key={index} className="relative">
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary to-transparent" />
                )}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4 relative z-10">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Why Choose <span className="text-accent">Banterswap</span>?
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Secure Transactions</h3>
                    <p className="text-primary-foreground/80 text-sm">
                      QR code verification and manual authentication ensure safe and trusted exchanges.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Growing Community</h3>
                    <p className="text-primary-foreground/80 text-sm">
                      Join thousands of active traders and expand your network globally.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Globe className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Offline Messaging</h3>
                    <p className="text-primary-foreground/80 text-sm">
                      Stay connected even without internet with our local WiFi messaging system.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Analytics & Insights</h3>
                    <p className="text-primary-foreground/80 text-sm">
                      Track your activity, transactions, and discover trends to make better trades.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 rounded-2xl p-8 backdrop-blur-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <Package className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <div className="text-2xl font-bold">15K+</div>
                    <div className="text-xs text-primary-foreground/60">Active Listings</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <Gavel className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <div className="text-2xl font-bold">3K+</div>
                    <div className="text-xs text-primary-foreground/60">Live Auctions</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <Briefcase className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <div className="text-2xl font-bold">8K+</div>
                    <div className="text-xs text-primary-foreground/60">Jobs Posted</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <Truck className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <div className="text-2xl font-bold">2K+</div>
                    <div className="text-xs text-primary-foreground/60">Delivery Partners</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary to-primary/80 rounded-3xl p-8 md:p-12 text-center text-primary-foreground">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Trading?
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Join thousands of users already trading on Banterswap. Create your free account
              today and discover a new way to exchange value.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground px-8">
                  Create Free Account
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/admin/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 text-primary-foreground hover:bg-white/10 px-8"
                >
                  Admin Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
