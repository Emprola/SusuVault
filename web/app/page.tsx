import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingProtectionSection } from "@/components/landing/LandingProtectionSection";
import { LandingStepsSection } from "@/components/landing/LandingStepsSection";
import { LandingSyncSection } from "@/components/landing/LandingSyncSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#0B1120]">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingSyncSection />
        <LandingProtectionSection />
        <LandingStepsSection />
      </main>
      <LandingFooter />
    </div>
  );
}
