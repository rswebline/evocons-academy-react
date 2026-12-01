import React from 'react';
import HomeHero from '../components/home/HomeHero';
import MarketScenario from '../components/home/MarketScenario';
import CareerProfiles from '../components/home/CareerProfiles';
import OrientationBanner from '../components/home/OrientationBanner';
import TrainingOffer from '../components/home/TrainingOffer';
import WhyAcademy from '../components/home/WhyAcademy';
import AcademyMethod from '../components/home/AcademyMethod';
import AiLiteracyAssessment from '../components/home/AiLiteracyAssessment';
import CareerDevelopment from '../components/home/CareerDevelopment';
import EditorialResources from '../components/home/EditorialResources';
import AcademyBusiness from '../components/home/AcademyBusiness';
import HomepageClosing from '../components/home/HomepageClosing';

export default function Home() {
  React.useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;

    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <main id="home">
      <HomeHero />
      <MarketScenario />
      <CareerProfiles />
      <OrientationBanner />
      <TrainingOffer />
      <WhyAcademy />
      <AcademyMethod />
      <AiLiteracyAssessment />
      <CareerDevelopment />
      <EditorialResources />
      <AcademyBusiness />
      <HomepageClosing />
    </main>
  );
}
