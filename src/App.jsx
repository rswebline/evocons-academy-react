import BusinessPage from './pages/BusinessPage';
import ContactPage from './pages/ContactPage';
import AssessmentPage from './pages/AssessmentPage';
import { isBusinessPage, isContactPage, isAssessmentPage, isGiftPage } from './config/app';
import { GiftPage, PromotionBar } from './components/Promotions';
import React from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CatalogPage from './pages/CatalogPage';
import Home from './pages/Home';
import CoursePage from './pages/CoursePage';
import InterestPage from './pages/InterestPage';
import PrivacyPage from './pages/PrivacyPage';
import CareerPage from './pages/CareerPage';
import MethodPage from './pages/MethodPage';
import OrientationPage from './pages/OrientationPage';
import { catalogUrl, isCatalogPage, isPrivacyPage, isInterestPage, isCoursePage, isCareerPage, isMethodPage, isOrientationPage, pathname, readCatalogFilters } from './config/app';

function App() {
  const { area, level } = readCatalogFilters();
  const { hash, search } = window.location;
  const legacyCatalog = pathname === '/' && (
    hash === '#corsi' || (!hash && new URLSearchParams(search).has('ambito'))
  );

  React.useEffect(() => {
    if (legacyCatalog) window.location.replace(catalogUrl(area, level));
  }, [legacyCatalog, area, level]);

  if (legacyCatalog) return null;

  const page = isBusinessPage ? <BusinessPage /> : isContactPage ? <ContactPage /> : isAssessmentPage ? <AssessmentPage /> : isGiftPage ? <GiftPage /> : isCareerPage
    ? <CareerPage />
    : isMethodPage
      ? <MethodPage />
      : isOrientationPage
        ? <OrientationPage />
        : isPrivacyPage
          ? <PrivacyPage />
          : isInterestPage
            ? <InterestPage />
            : isCoursePage
              ? <CoursePage />
              : isCatalogPage
                ? <CatalogPage />
                : <Home />;

  return <><Header />{page}<Footer />{pathname === '/' && <PromotionBar />}</>;
}

export default App;
