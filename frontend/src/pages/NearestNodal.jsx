import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import NearestOfficeMap from '../components/NearestOfficeMap';

const NearestNodal = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased">
      <Header
        showUtilityBar={true}
        showLanguageSelector={true}
        showSimpleMode={true}
      />

      <main className="flex-1 w-full max-w-[1350px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 text-xs text-slate-500 flex items-center gap-1.5"
        >
          <Link
            to="/"
            className="hover:underline text-navy-ink font-semibold flex items-center gap-1 no-underline"
          >
            <span className="material-symbols-outlined text-[14px]">home</span>
            <span>{t('nav.home')}</span>
          </Link>
          <span className="material-symbols-outlined text-[12px] text-slate-400">chevron_right</span>
          <span className="text-slate-800 font-bold">Nearest Nodal Officer Directory</span>
        </nav>

        <div className="bg-surface-white border border-slate-300 border-t-4 border-t-navy-ink p-6 md:p-8 shadow-2xs mb-8">
          <h1 className="font-serif text-2xl md:text-3xl text-navy-ink font-bold mb-2">
            Nearest Municipal &amp; Nodal Officer Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
            Locate nodal grievance escalation centers, municipal ward headquarters, and contact personnel across BBMP, Bescom, and BWSSB jurisdiction.
          </p>
        </div>

        <div className="bg-surface-white border border-slate-300 p-4 md:p-6 shadow-2xs">
          <NearestOfficeMap height="500px" />
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
};

export default NearestNodal;
