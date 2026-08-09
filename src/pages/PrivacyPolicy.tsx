import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import KilroyFooter from "@/components/KilroyFooter";

export default function PrivacyPolicy() {
  const lastUpdated = "January 19, 2025";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Privacy Policy"
        description="Privacy Policy for Forged Operator - Learn how we collect, use, and protect your personal information."
        path="/privacy"
      />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/" aria-label="Back to home" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-mono font-bold text-lg">PRIVACY POLICY</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="prose prose-invert prose-sm max-w-none">
          <p className="text-muted-foreground font-mono text-sm mb-8">
            Last Updated: {lastUpdated}
          </p>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">1. Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              Forged Operator ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and website (collectively, the "Service").
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">2. Information We Collect</h2>
            
            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Personal Information</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              When you create an account, we collect:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
              <li>Email address</li>
              <li>Name (optional)</li>
              <li>Height and weight (optional, for workout calculations)</li>
            </ul>

            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Training Data</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              To provide personalized training programs, we collect:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
              <li>Workout logs and exercise history</li>
              <li>Training preferences and goals</li>
              <li>Performance metrics (weights, reps, times)</li>
              <li>Session notes and feedback</li>
            </ul>

            <h3 className="text-base font-mono font-semibold text-foreground mt-4 mb-2">Usage Information</h3>
            <p className="text-muted-foreground leading-relaxed">
              We automatically collect certain information when you use the Service, including device information, IP address, and usage patterns.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">3. How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We use the information we collect to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Provide and maintain the Service</li>
              <li>Generate personalized training programs</li>
              <li>Track your progress and provide performance insights</li>
              <li>Process payments and manage subscriptions</li>
              <li>Send you updates, notifications, and support messages</li>
              <li>Improve and optimize the Service</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">4. Data Storage and Security</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Your data is stored securely using industry-standard encryption and security practices. We use Supabase for database services and Stripe for payment processing, both of which maintain SOC 2 compliance.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              While we implement safeguards to protect your information, no method of electronic transmission or storage is 100% secure. We cannot guarantee absolute security.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">5. Data Sharing</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We do not sell your personal information. We may share your information with:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li><strong>Service Providers:</strong> Third parties that help us operate the Service (e.g., payment processors, email services)</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">6. Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Depending on your location, you may have the right to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to or restrict certain processing</li>
              <li>Data portability</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">7. Deleting Your Account and Data</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You can permanently delete your Forged Operator account and all associated data at any time directly from within the app:
            </p>
            <ol className="list-decimal list-inside text-muted-foreground space-y-1 mb-4">
              <li>Open the app and sign in to your account.</li>
              <li>Tap <strong className="text-foreground">Profile</strong> in the bottom navigation.</li>
              <li>Scroll to the bottom of the Profile screen.</li>
              <li>Tap <strong className="text-foreground">Delete My Account</strong> under the delete-account card.</li>
              <li>Read the warning, then type <strong className="text-foreground">DELETE</strong> in the confirmation field.</li>
              <li>Tap <strong className="text-foreground">Delete Forever</strong> to confirm.</li>
            </ol>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Once confirmed, we immediately cancel any active subscription in Stripe, erase your profile, workout logs, cardio and Hyrox sessions, macro data, personal records, reviews, and feedback, and then remove your Supabase Auth login. This process is permanent and cannot be undone.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              If you cannot access the app or need assistance, contact us at <strong className="text-foreground">support@forgedoperator.com</strong> and we will process your deletion request within 30 days.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">8. Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">
              We retain your personal information for as long as your account is active or as needed to provide you with the Service. You may request deletion of your account and associated data at any time by contacting us.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">9. Children's Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              The Service is not intended for users under 13 years of age. We do not knowingly collect personal information from children under 13. If we learn we have collected such information, we will delete it promptly.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">10. Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-mono font-bold text-foreground mb-4">11. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about this Privacy Policy or our data practices, please contact us at:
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
