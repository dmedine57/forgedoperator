import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Smartphone, Share, PlusSquare, MoreVertical, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import SEOHead from "@/components/SEOHead";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Install() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // Detect platform
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua));
    setIsAndroid(/Android/.test(ua));

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    // Listen for install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // Listen for successful install
    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      toast.success("App installed successfully!");
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      toast.info("Use your browser menu to install");
      return;
    }

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  const seoHead = (
    <SEOHead 
      title="Install App"
      description="Install Forged Operator on your device for the best training experience. Available as a PWA for iOS and Android."
      path="/install"
    />
  );

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        {seoHead}
        <div className="text-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-primary mx-auto" />
          <h1 className="text-2xl font-bold text-foreground">Already Installed</h1>
          <p className="text-muted-foreground">
            Forged Operator is installed on your device.
          </p>
          <Button onClick={() => window.location.href = "/"} className="mt-4">
            Open App
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {seoHead}
      {/* Header */}
      <div className="text-center pt-8 pb-6">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Smartphone className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Install Forged Operator</h1>
        <p className="text-muted-foreground text-sm">
          Add to your home screen for the best experience
        </p>
      </div>

      {/* Benefits */}
      <Card className="mb-6 border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Works offline</p>
              <p className="text-xs text-muted-foreground">Access your workouts anytime</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Full-screen experience</p>
              <p className="text-xs text-muted-foreground">No browser bars, feels native</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Quick access</p>
              <p className="text-xs text-muted-foreground">Launch from your home screen</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Install Button (Android/Desktop with prompt) */}
      {deferredPrompt && (
        <Button 
          onClick={handleInstallClick} 
          size="lg" 
          className="w-full mb-6 gap-2"
        >
          <Download className="w-5 h-5" />
          Install App
        </Button>
      )}

      {/* iOS Instructions */}
      {isIOS && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Share className="w-5 h-5" />
              Install on iPhone/iPad
            </h3>
            <ol className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">1</span>
                <span className="text-muted-foreground">
                  Tap the <strong className="text-foreground">Share</strong> button <Share className="w-4 h-4 inline" /> in Safari
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">2</span>
                <span className="text-muted-foreground">
                  Scroll down and tap <strong className="text-foreground">Add to Home Screen</strong> <PlusSquare className="w-4 h-4 inline" />
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">3</span>
                <span className="text-muted-foreground">
                  Tap <strong className="text-foreground">Add</strong> in the top right
                </span>
              </li>
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Android Instructions (fallback if no prompt) */}
      {isAndroid && !deferredPrompt && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <MoreVertical className="w-5 h-5" />
              Install on Android
            </h3>
            <ol className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">1</span>
                <span className="text-muted-foreground">
                  Tap the <strong className="text-foreground">menu</strong> <MoreVertical className="w-4 h-4 inline" /> in Chrome
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">2</span>
                <span className="text-muted-foreground">
                  Tap <strong className="text-foreground">Add to Home screen</strong>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">3</span>
                <span className="text-muted-foreground">
                  Tap <strong className="text-foreground">Add</strong> to confirm
                </span>
              </li>
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Desktop fallback */}
      {!isIOS && !isAndroid && !deferredPrompt && (
        <Card className="border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Use your browser's menu to install this app, or visit on a mobile device for the best experience.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Back link */}
      <div className="mt-auto pt-6 text-center">
        <Button variant="ghost" onClick={() => window.history.back()}>
          Back to App
        </Button>
      </div>
    </div>
  );
}
