import type { Metadata } from 'next';
import AchievementsSection from '@/components/achievements/AchievementsSection';
import CertificatesSection from '@/components/achievements/CertificatesSection';

export const metadata: Metadata = {
  title: 'Certificates & Achievements',
};

export default function CertificatesPage() {
  return (
    <main id="main-content">
      <CertificatesSection />
      <AchievementsSection />
    </main>
  );
}
