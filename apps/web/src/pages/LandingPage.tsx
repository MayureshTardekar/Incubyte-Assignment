import { PublicHeader } from '../components/PublicHeader';
import { RouteMeta } from '../components/RouteMeta';
import { CategoryRail } from '../components/landing/CategoryRail';
import { HeroSection } from '../components/landing/HeroSection';
import { HowItWorks } from '../components/landing/HowItWorks';
import { PreviewWall } from '../components/landing/PreviewWall';
import { PublicFooter } from '../components/landing/PublicFooter';
import { TrustStrip } from '../components/landing/TrustStrip';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <RouteMeta title="Encore — Find your next night out" />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <HeroSection />
        <CategoryRail />
        <HowItWorks />
        <TrustStrip />
        <PreviewWall />
      </main>
      <PublicFooter />
    </div>
  );
}
