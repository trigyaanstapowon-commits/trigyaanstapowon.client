import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

import {
  HeroSection,
  TrustStrip,
  ProblemSection,
  MethodSection,
  StoriesSection,
  GuideSection,
  ModulesSection,
  FitSection,
  BookingBand,
  FAQSection,
  FinalCTA,
} from '../components/home';

import './Home.css';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <TrustStrip />
        <ProblemSection />
        <MethodSection />
        <StoriesSection />
        <GuideSection />
        <ModulesSection />
        <FitSection />
        <BookingBand />
        <FAQSection />
        <FinalCTA />
      </main>

      <Footer />

      <Link to="/book" className="mobile-book-cta">
        Book discovery call · ₹199
        <i className="bi bi-arrow-up-right" aria-hidden="true" />
      </Link>
    </>
  );
}