"use client";

import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  QrCode,
  Camera,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  KeyRound,
} from "lucide-react";

interface QRResult {
  valid: boolean;
  message: string;
  qrCode?: {
    id: string;
    type: string;
    referenceId: string;
  };
  referenceData?: unknown;
}

export default function QRScannerPage() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scanResult, setScanResult] = useState<QRResult | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showManualAuth, setShowManualAuth] = useState(false);
  const [manualCredentials, setManualCredentials] = useState({
    email: "",
    password: "",
  });
  const scannerRef = useRef<HTMLDivElement>(null);
  const [html5QrCode, setHtml5QrCode] = useState<unknown>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    // Dynamic import of html5-qrcode
    const initScanner = async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (scannerRef.current && !html5QrCode) {
        const scanner = new Html5Qrcode("qr-reader");
        setHtml5QrCode(scanner);
      }
    };
    initScanner();

    return () => {
      // Stop scanner on cleanup
      if (html5QrCode && typeof (html5QrCode as { stop: () => void }).stop === "function") {
        (html5QrCode as { stop: () => void }).stop().catch(console.error);
      }
    };
  }, []);

  const startScanning = async () => {
    if (!html5QrCode) return;

    setIsScanning(true);
    try {
      await (html5QrCode as {
        start: (
          camera: string,
          config: unknown,
          callback: (decodedText: string) => void,
          errorCallback: (error: string) => void
        ) => void;
      }).start(
        "environment",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleQRCode(decodedText);
        },
        () => {
          // QR code scanning error - ignore
        }
      );
    } catch {
      toast({
        variant: "destructive",
        title: "Camera Error",
        description: "Could not access camera. Please check permissions.",
      });
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    if (html5QrCode && isScanning) {
      try {
        await (html5QrCode as { stop: () => void }).stop();
        setIsScanning(false);
      } catch {
        console.error("Error stopping scanner");
      }
    }
  };

  const handleQRCode = async (code: string) => {
    setIsVerifying(true);
    stopScanning();

    try {
      const response = await fetch("/api/qr/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();

      if (!data.valid) {
        setFailedAttempts((prev) => {
          const newCount = prev + 1;
          if (newCount >= 2) {
            setShowManualAuth(true);
          }
          return newCount;
        });
      }

      setScanResult(data);
    } catch {
      setScanResult({
        valid: false,
        message: "Failed to verify QR code",
      });
      setFailedAttempts((prev) => prev + 1);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleManualVerification = async () => {
    if (!manualCode.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a code",
      });
      return;
    }

    await handleQRCode(manualCode.trim());
  };

  const handleManualAuth = async () => {
    if (!manualCredentials.email || !manualCredentials.password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter your credentials",
      });
      return;
    }

    setIsVerifying(true);
    try {
      // Verify credentials
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manualCredentials),
      });

      if (!response.ok) {
        throw new Error("Invalid credentials");
      }

      setScanResult({
        valid: true,
        message: "Manual authentication successful",
      });
      setShowManualAuth(false);
      setFailedAttempts(0);

      toast({
        title: "Success",
        description: "Manual authentication successful",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Invalid credentials. Please try again.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const resetScanner = () => {
    setScanResult(null);
    setManualCode("");
    setFailedAttempts(0);
    setShowManualAuth(false);
    setManualCredentials({ email: "", password: "" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
                <QrCode className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold mb-2">QR Scanner</h1>
              <p className="text-muted-foreground">
                Scan QR codes to verify listings, transactions, and deliveries
              </p>
            </div>

            {!isAuthenticated && (
              <Alert className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please login to use the QR scanner
                </AlertDescription>
              </Alert>
            )}

            {/* Scanner Area */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Scanner
                </CardTitle>
                <CardDescription>
                  Point your camera at a QR code to scan
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* QR Reader Container */}
                <div
                  id="qr-reader"
                  ref={scannerRef}
                  className="w-full aspect-square bg-muted rounded-lg overflow-hidden"
                />

                {/* Scanner Controls */}
                <div className="flex gap-2">
                  {!isScanning ? (
                    <Button
                      className="flex-1 bg-primary hover:bg-primary/90"
                      onClick={startScanning}
                      disabled={!isAuthenticated || isVerifying}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Start Scanner
                    </Button>
                  ) : (
                    <Button
                      className="flex-1"
                      variant="destructive"
                      onClick={stopScanning}
                    >
                      Stop Scanner
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Manual Entry */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5" />
                  Manual Entry
                </CardTitle>
                <CardDescription>
                  Enter the QR code manually if scanning fails
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="manualCode">QR Code</Label>
                  <Input
                    id="manualCode"
                    placeholder="Enter the code manually..."
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                  />
                </div>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={handleManualVerification}
                  disabled={!isAuthenticated || isVerifying || !manualCode.trim()}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify Code"
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Failed Attempts Warning */}
            {failedAttempts > 0 && !showManualAuth && (
              <Alert className="mb-6 border-yellow-500 bg-yellow-500/10">
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <AlertDescription>
                  {failedAttempts} failed scan(s). After 2 failed attempts, you
                  can use manual authentication.
                </AlertDescription>
              </Alert>
            )}

            {/* Manual Auth (after 2 failed scans) */}
            {showManualAuth && (
              <Card className="mb-6 border-yellow-500">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-600">
                    <KeyRound className="h-5 w-5" />
                    Manual Authentication
                  </CardTitle>
                  <CardDescription>
                    2 failed scans detected. Please authenticate manually.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="authEmail">Email</Label>
                    <Input
                      id="authEmail"
                      type="email"
                      placeholder="your@email.com"
                      value={manualCredentials.email}
                      onChange={(e) =>
                        setManualCredentials({
                          ...manualCredentials,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="authPassword">Password</Label>
                    <Input
                      id="authPassword"
                      type="password"
                      placeholder="Enter your password"
                      value={manualCredentials.password}
                      onChange={(e) =>
                        setManualCredentials({
                          ...manualCredentials,
                          password: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Button
                    className="w-full bg-yellow-500 hover:bg-yellow-600"
                    onClick={handleManualAuth}
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Authenticating...
                      </>
                    ) : (
                      "Authenticate Manually"
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Scan Result */}
            {scanResult && (
              <Card
                className={`${
                  scanResult.valid
                    ? "border-accent bg-accent/5"
                    : "border-destructive bg-destructive/5"
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    {scanResult.valid ? (
                      <CheckCircle className="h-12 w-12 text-accent" />
                    ) : (
                      <XCircle className="h-12 w-12 text-destructive" />
                    )}
                    <div>
                      <h3
                        className={`text-lg font-bold ${
                          scanResult.valid ? "text-accent" : "text-destructive"
                        }`}
                      >
                        {scanResult.valid ? "Verified" : "Verification Failed"}
                      </h3>
                      <p className="text-muted-foreground">{scanResult.message}</p>
                    </div>
                  </div>

                  {scanResult.valid && scanResult.qrCode && (
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{scanResult.qrCode.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Reference ID: {scanResult.qrCode.referenceId}
                      </p>
                    </div>
                  )}

                  <Button
                    className="mt-4"
                    variant="outline"
                    onClick={resetScanner}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Scan Another
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
