import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import KilroyFooter from "@/components/KilroyFooter";

export default function TermsOfService() {
  const lastUpdated = "January 19, 2025";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Terms of Service"
        description="Terms of Service for Forged Operator - Read our terms and conditions for using the training platform."
        path="/terms"
      />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/" aria-label="Back to home" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-mono font-bold text-lg">TERMS OF SERVICE</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="prose prose-invert prose-sm max-w-none">
          <p className="text-muted-foreground font-mono text-sm mb-8">
            Last Updated: {lastUpdated}
          </p>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using Forged Operator ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service. We reserve the right to modify these Terms at any time, and your continued use of the Service constitutes acceptance of any changes.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">2. Description of Service</h2>
            <p className="text-muted-foreground leading-relaxed">
              Forged Operator is a fitness training application that provides personalized workout programs, exercise tracking, and performance analytics. The Service is available via web browser, progressive web app (PWA), and native mobile applications.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">3. Account Registration</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              To use certain features of the Service, you must create an account. You agree to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Provide accurate, current, and complete information</li>
              <li>Maintain and promptly update your account information</li>
              <li>Keep your password secure and confidential</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Notify us immediately of any unauthorized use</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">4. Subscription and Payments</h2>
            
            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Free Trial</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              New users may be eligible for a free trial period. You may cancel at any time during the trial to avoid charges. Trial eligibility is limited to one per user.
            </p>

            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Subscription Plans</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Paid subscriptions are billed in advance on a recurring basis (monthly, quarterly, or yearly). Your subscription will automatically renew unless cancelled before the renewal date.
            </p>

            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Cancellation</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You may cancel your subscription at any time. Cancellation takes effect at the end of the current billing period. No refunds are provided for partial billing periods.
            </p>

            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Price Changes</h3>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to modify subscription prices. You will be notified of any price changes before they take effect.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">5. Acceptable Use</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You agree not to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Use the Service for any unlawful purpose</li>
              <li>Share your account credentials with others</li>
              <li>Attempt to reverse engineer or extract source code</li>
              <li>Interfere with or disrupt the Service</li>
              <li>Use automated systems to access the Service without permission</li>
              <li>Impersonate any person or entity</li>
              <li>Upload malicious content or code</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">6. Health and Fitness Disclaimer</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              <strong className="text-foreground">IMPORTANT:</strong> The Service provides general fitness information and workout programs. It is not intended as medical advice and should not replace consultation with qualified healthcare professionals.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Before beginning any exercise program, you should:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
              <li>Consult with a physician or healthcare provider</li>
              <li>Understand your physical limitations</li>
              <li>Stop immediately if you experience pain, dizziness, or discomfort</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed">
              You assume all risks associated with using the exercise programs and information provided through the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">7. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              All content, features, and functionality of the Service—including text, graphics, logos, icons, images, audio, video, software, and the compilation thereof—are the exclusive property of Forged Operator and are protected by copyright, trademark, and other intellectual property laws.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">8. User Content</h2>
            <p className="text-muted-foreground leading-relaxed">
              You retain ownership of any content you submit (such as workout notes or feedback). By submitting content, you grant us a non-exclusive, royalty-free license to use, store, and display such content as necessary to provide and improve the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">9. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, FORGED OPERATOR SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Loss of profits, data, or use</li>
              <li>Personal injury or property damage</li>
              <li>Any damages arising from your use of the Service</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">10. Disclaimer of Warranties</h2>
            <p className="text-muted-foreground leading-relaxed">
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">11. Termination</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may terminate or suspend your account and access to the Service immediately, without prior notice, for any reason, including breach of these Terms. Upon termination, your right to use the Service ceases immediately.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">12. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to conflict of law principles.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">13. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about these Terms of Service, please contact us at:
            </p>
            <p className="text-muted-foreground mt-2">
              <strong className="text-foreground">Email:</strong> support@forgedoperator.com
            </p>
          </section>
        </div>
      </main>

      <KilroyFooter />
    </div>
  );
}
