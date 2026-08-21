import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import { MOCK_SCHEMES } from './Schemes';

export const Profile = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, isOfficer, logout } = useAuth();
  const navigate = useNavigate();
  const [isSimpleMode, setIsSimpleMode] = useState(false);

  // Mock citizen grievances
  const myGrievances = [
    {
      id: 'TICK-8F4A2C',
      issue: 'Deep pothole cluster and damaged asphalt curb near zebra crossing',
      department: 'Roads and Footpaths',
      status: 'In Progress',
      submittedDate: 'Oct 12, 2024',
      stage: 3,
    },
    {
      id: 'TICK-4A8E19',
      issue: 'Underground drinking water pipeline fracture causing street flooding',
      department: 'Water',
      status: 'Routed',
      submittedDate: 'Today • 08:45 AM',
      stage: 2,
    },
  ];

  // Mock saved schemes (first 3 by default)
  const savedSchemeIds = ['pm-kisan', 'pm-jay', 'gruha-lakshmi-ka'];
  const savedSchemesList = MOCK_SCHEMES.filter((s) => savedSchemeIds.includes(s.id));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased">
        <Header showLanguageSelector={true} showSimpleMode={true} />
        <main className="flex-grow flex items-center justify-center p-6 pb-24 md:pb-12">
          <div className="bg-surface-white border border-border-subtle rounded-xl p-8 max-w-md w-full text-center shadow-sm flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-navy-ink/10 text-navy-ink flex items-center justify-center">
              <span className="material-symbols-outlined text-[36px]">account_circle</span>
            </div>
            <h2 className="text-headline-md font-bold text-navy-ink">{t('profile.sign_in_prompt')}</h2>
            <p className="text-sm text-on-surface-variant">
              {t('profile.sign_in_desc')}
            </p>
            <Link
              to="/login"
              className="w-full bg-navy-ink hover:bg-[#083058] text-white py-3 px-4 rounded-lg font-bold text-sm transition-colors mt-2 no-underline shadow-xs"
            >
              {t('profile.go_to_login')}
            </Link>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container">
      <Header
        showLanguageSelector={true}
        showSimpleMode={true}
        isSimpleMode={isSimpleMode}
        onToggleSimpleMode={() => setIsSimpleMode(!isSimpleMode)}
      />

      <main className="flex-grow w-full max-w-[1080px] mx-auto px-margin-mobile md:px-margin-desktop py-8 flex flex-col gap-8 pb-24 md:pb-16">
        {/* User Identity Card */}
        <div className="bg-surface-white border border-border-subtle rounded-xl p-6 shadow-sm border-t-4 border-t-navy-ink flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-navy-ink text-white flex items-center justify-center text-xl font-black shadow-xs">
              {isOfficer ? 'EMP' : 'CIT'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-headline-sm font-bold text-navy-ink">
                  {user.name || (isOfficer ? `Officer ${user.employeeId}` : t('header.citizen'))}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-growth-green/10 text-growth-green border border-growth-green/30 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">verified</span>
                  <span>{isOfficer ? t('profile.officer_verified') : t('profile.verified')}</span>
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-3">
                <span>{user.phone ? `Phone: +91 ${user.phone}` : `ID: ${user.id}`}</span>
                <span>•</span>
                <span>Role: <strong className="capitalize text-navy-ink">{user.role}</strong></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center">
            {isOfficer && (
              <Link
                to="/officer-dashboard"
                className="px-4 py-2 bg-navy-ink text-white rounded-lg text-xs font-bold hover:bg-[#083058] transition-colors no-underline flex items-center gap-1.5 shadow-xs"
              >
                <span className="material-symbols-outlined text-[16px]">dashboard</span>
                <span>{t('officer.portal_title')}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 border border-border-subtle bg-surface text-error rounded-lg text-xs font-bold hover:bg-error/10 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>{t('header.logout')}</span>
            </button>
          </div>
        </div>

        {/* Accessibility & Language Preference */}
        <div className="bg-surface-white border border-border-subtle rounded-xl p-5 shadow-xs flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-saffron-action/10 text-saffron-action flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">accessibility_new</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-navy-ink">{t('profile.simple_mode_title')}</h3>
              <p className="text-xs text-on-surface-variant">
                {t('profile.simple_mode_desc')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSimpleMode(!isSimpleMode)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer ${
              isSimpleMode
                ? 'bg-navy-ink text-white border-navy-ink shadow-xs'
                : 'bg-surface text-on-surface-variant border-border-subtle hover:bg-surface-container'
            }`}
          >
            {isSimpleMode ? t('profile.enabled') : t('profile.disabled')}
          </button>
        </div>

        {/* Section 1: My Grievances */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-headline-sm font-bold text-navy-ink">
                {t('profile.my_grievances')} ({myGrievances.length})
              </h2>
              <p className="text-xs text-on-surface-variant">{t('profile.track_timelines')}</p>
            </div>
            <Link
              to="/file-grievance"
              className="px-3.5 py-1.5 bg-saffron-action hover:bg-[#e68a2e] text-white rounded-lg text-xs font-bold transition-colors no-underline flex items-center gap-1 shadow-xs"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              <span>{t('profile.file_new')}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myGrievances.map((g) => (
              <div
                key={g.id}
                className="bg-surface-white border border-border-subtle rounded-lg p-4 shadow-xs flex flex-col justify-between gap-3 border-l-4 border-l-navy-ink"
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-mono text-xs font-bold text-navy-ink">{g.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-saffron-action/10 text-saffron-action text-[11px] font-bold border border-saffron-action/25">
                      {g.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-navy-ink line-clamp-2">{g.issue}</h4>
                  <p className="text-[11px] text-on-surface-variant mt-1">
                    Dept: <strong className="text-navy-ink">{g.department}</strong> • {g.submittedDate}
                  </p>
                </div>
                <Link
                  to={`/track`}
                  className="text-xs font-bold text-navy-ink hover:text-saffron-action flex items-center gap-1 mt-1 no-underline"
                >
                  <span>{t('home.view_timeline')}</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Saved Schemes */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-headline-sm font-bold text-navy-ink">
                {t('profile.saved_schemes')} ({savedSchemesList.length})
              </h2>
              <p className="text-xs text-on-surface-variant">{t('profile.saved_schemes_sub')}</p>
            </div>
            <Link
              to="/schemes"
              className="text-xs font-bold text-navy-ink hover:underline flex items-center gap-1 no-underline"
            >
              <span>{t('profile.explore_all')} ({MOCK_SCHEMES.length})</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {savedSchemesList.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-surface-white border border-border-subtle rounded-lg p-4 shadow-xs flex flex-col justify-between border-t-4 border-t-growth-green"
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-surface-container text-navy-ink uppercase">
                      {scheme.category}
                    </span>
                    <span className="material-symbols-outlined text-saffron-action text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      bookmark
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-navy-ink line-clamp-2">{scheme.title}</h4>
                  <p className="text-[11px] font-bold text-growth-green mt-1">{scheme.benefit}</p>
                  <p className="text-[11px] text-on-surface-variant line-clamp-2 mt-1">{scheme.benefitDescription}</p>
                </div>
                <a
                  href={scheme.learnMoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-xs font-bold text-navy-ink hover:underline flex items-center gap-1 no-underline"
                >
                  <span>{t('profile.apply_official')}</span>
                  <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;
