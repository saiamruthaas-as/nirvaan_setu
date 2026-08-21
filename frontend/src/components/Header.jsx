import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export const ALL_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'mr', label: 'मराठी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'ml', label: 'മലയാളം' },
];

/**
 * Government Portal Header Component
 * Includes:
 * 1. GIGW-compliant Top Utility Bar (Skip to Content, Screen Reader, Sitemap, Language, Last Updated)
 * 2. Flat White Anchor Header with Serif Typography & Government of India Line
 * 3. 7-Language Selector, Accessibility/Simple Mode, and Citizen/Officer Action Buttons
 */
export const Header = ({
  title,
  subtitle,
  languages = ALL_LANGUAGES,
  showUtilityBar = true,
  showLanguageSelector = true,
  showSimpleMode = true,
  isSimpleMode = false,
  onToggleSimpleMode,
  showLoginButton = true,
  badge = '',
  variant = 'default',
  logo = null,
  navLinks = [],
  className = '',
}) => {
  const { t, i18n } = useTranslation();
  const isOfficer = variant === 'officer';
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [fontSizeOffset, setFontSizeOffset] = useState(0);

  const displayTitle = title || t('header.title');
  const displaySubtitle = subtitle !== undefined ? subtitle : 'National Citizen Redressal & Scheme Delivery Network';

  const currentLangCode = i18n.language ? i18n.language.split('-')[0] : 'en';
  const currentLangObj = languages.find((l) => l.code === currentLangCode) || languages[0];

  const handleLanguageSelect = (code) => {
    i18n.changeLanguage(code);
    setLangDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleScreenReaderClick = () => {
    alert('Screen Reader Access: This portal complies with WCAG 2.1 Level AA and GIGW 3.0 standards. Use Tab and Shift+Tab to navigate through landmarks and interactive elements.');
  };

  const adjustFontSize = (delta) => {
    const newOffset = Math.max(-2, Math.min(2, fontSizeOffset + delta));
    setFontSizeOffset(newOffset);
    document.documentElement.style.fontSize = `${100 + newOffset * 5}%`;
  };

  const resetFontSize = () => {
    setFontSizeOffset(0);
    document.documentElement.style.fontSize = '100%';
  };

  return (
    <div className={`w-full flex flex-col z-50 sticky top-0 ${className}`}>
      {/* 1. TOP UTILITY BAR (GIGW 3.0 Compliant Convention) */}
      {showUtilityBar && (
        <div className="w-full bg-[#071d36] text-slate-200 border-b border-slate-800 text-[11px] font-sans px-margin-mobile md:px-margin-desktop py-1 flex justify-between items-center select-none">
          {/* Left utility links */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <a
              href="#main-content"
              className="text-slate-200 hover:text-white hover:underline focus:outline-none focus:bg-navy-ink focus:ring-1 focus:ring-amber-400 px-1 py-0.5"
            >
              {t('header.skip_to_main')}
            </a>
            <span className="text-slate-500 hidden xs:inline">|</span>
            <button
              type="button"
              onClick={handleScreenReaderClick}
              className="text-slate-200 hover:text-white hover:underline hidden sm:inline-block cursor-pointer bg-transparent border-0 p-0 text-[11px]"
              title="Screen Reader Access Information"
            >
              {t('header.screen_reader')}
            </button>
            <span className="text-slate-500 hidden sm:inline">|</span>
            <Link
              to="/sitemap"
              className="text-slate-200 hover:text-white hover:underline hidden md:inline-block no-underline"
            >
              {t('header.sitemap')}
            </Link>
            <span className="text-slate-500 hidden md:inline">|</span>
            {/* Text Resizer Controls */}
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={() => adjustFontSize(-1)}
                className="px-1.5 py-0.5 border border-slate-600 bg-slate-800/80 hover:bg-slate-700 text-[10px] font-bold text-white rounded-xs"
                title="Decrease font size"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFontSize}
                className="px-1.5 py-0.5 border border-slate-600 bg-slate-800/80 hover:bg-slate-700 text-[10px] font-bold text-white rounded-xs"
                title="Default font size"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => adjustFontSize(1)}
                className="px-1.5 py-0.5 border border-slate-600 bg-slate-800/80 hover:bg-slate-700 text-[10px] font-bold text-white rounded-xs"
                title="Increase font size"
              >
                A+
              </button>
            </div>
          </div>

          {/* Right utility items */}
          <div className="flex items-center gap-2 sm:gap-3 text-slate-300">
            <span className="hidden lg:inline text-slate-300 font-semibold tracking-wider">
              भारत सरकार | Government of India
            </span>
            <span className="text-slate-500 hidden lg:inline">|</span>
            <span className="font-mono text-[10px] sm:text-[11px] text-slate-300">
              {t('header.last_updated')} <strong className="text-white font-semibold">16 Aug 2026</strong>
            </span>
          </div>
        </div>
      )}

      {/* 2. MAIN HEADER BAR */}
      <header
        className={`w-full border-b-2 ${
          isOfficer
            ? 'bg-navy-ink border-saffron-action text-surface-white'
            : 'bg-surface-white border-navy-ink text-on-surface'
        } shadow-xs flex justify-between items-center px-margin-mobile md:px-margin-desktop py-2.5 min-h-[64px] transition-colors`}
      >
        {/* Left: Logo & Portal Title */}
        <Link to="/" className="flex items-center gap-3 no-underline group">
          {logo ? (
            logo
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <img
                src="/app_icon.png"
                alt="Nirvaran Setu Emblem"
                className="w-10 h-10 sm:w-11 sm:h-11 object-contain rounded-md shadow-xs bg-white p-0.5 border border-amber-400"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          <div className="flex flex-col">
            {/* Government Attribution line */}
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase ${
                isOfficer ? 'text-slate-300' : 'text-slate-600'
              }`}>
                भारत सरकार | Government of India
              </span>
              {badge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded-xs uppercase tracking-wider border ${
                    isOfficer
                      ? 'bg-surface-white/15 text-surface-white border-surface-white/30'
                      : 'bg-amber-100 text-navy-ink border-amber-300'
                  }`}
                >
                  {badge}
                </span>
              )}
            </div>

            {/* Portal Main Heading with Formal Serif Font */}
            <div className="flex items-center gap-2">
              <h1
                className={`font-serif text-lg sm:text-2xl font-bold tracking-tight leading-tight m-0 ${
                  isOfficer
                    ? 'text-surface-white'
                    : 'text-navy-ink'
                }`}
              >
                {displayTitle}
              </h1>
            </div>

            {/* Subtitle / Initiative Tag */}
            {displaySubtitle && (
              <span className={`text-[11px] sm:text-[12px] font-sans font-normal leading-tight hidden xs:inline ${
                isOfficer ? 'text-slate-300' : 'text-slate-600'
              }`}>
                {displaySubtitle}
              </span>
            )}
          </div>
        </Link>

        {/* Center: Desktop Navigation Links (if provided) */}
        {navLinks && navLinks.length > 0 && (
          <div className="hidden md:flex gap-4 items-center h-full">
            <nav className="flex gap-1 h-full" aria-label="Main Navigation">
              {navLinks.map((link, idx) => {
                const isActive = link.active;
                return (
                  <Link
                    key={idx}
                    to={link.href || '/'}
                    onClick={link.onClick || undefined}
                    className={`h-full px-3 py-1 flex items-center text-xs font-semibold transition-colors no-underline rounded-xs ${
                      isActive
                        ? isOfficer
                          ? 'text-surface-white font-bold bg-surface-white/20'
                          : 'text-navy-ink font-bold bg-primary-container/40 border-b-2 border-navy-ink'
                        : isOfficer
                        ? 'text-surface-white/80 hover:text-surface-white hover:bg-surface-white/10'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-navy-ink'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Right: 7-Language Selector, Simple Mode & Log In / User Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* 7-Language Native Script Selector */}
          {showLanguageSelector && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold transition-colors border rounded-xs cursor-pointer ${
                  isOfficer
                    ? 'bg-surface-white/10 text-surface-white border-surface-white/30 hover:bg-surface-white/20'
                    : 'bg-surface-white text-navy-ink border-slate-300 hover:bg-slate-50 shadow-2xs'
                }`}
                title="Change Language / भाषा बदलें"
                aria-label="Language Selector"
              >
                <span className="material-symbols-outlined text-[15px]">translate</span>
                <span className="text-xs font-semibold">{currentLangObj.label}</span>
                <span className="material-symbols-outlined text-[14px]">
                  {langDropdownOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {/* Dropdown Menu with all 7 Native Language Options */}
              {langDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-surface-white rounded-xs shadow-xl border border-slate-300 py-1 z-50 animate-fadeIn">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    भाषा चुनें / Select Language
                  </div>
                  {languages.map((lang) => {
                    const isSelected = currentLangCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageSelect(lang.code)}
                        className={`w-full text-left px-3 py-2 text-xs flex justify-between items-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-primary-container/30 text-navy-ink font-bold border-l-2 border-navy-ink'
                            : 'text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <span className="text-xs font-medium">{lang.label}</span>
                        {isSelected && (
                          <span className="material-symbols-outlined text-[14px] text-growth-green font-bold">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Video Guides & Help Navigation Link */}
          <Link
            to="/how-it-works"
            className={`px-2.5 py-1.5 rounded-xs transition-all duration-200 text-xs font-semibold hidden md:flex items-center gap-1.5 border no-underline ${
              isOfficer
                ? 'text-surface-white border-surface-white/30 hover:bg-surface-white/10'
                : 'text-navy-ink border-slate-300 bg-surface-white hover:bg-slate-50'
            }`}
            title="Watch Website Navigation & Usage Videos"
          >
            <span className="material-symbols-outlined text-[16px] text-saffron-action">
              ondemand_video
            </span>
            <span>Video Help Guides</span>
          </Link>

          {/* Simple Mode / Accessibility Toggle */}
          {showSimpleMode && (
            <button
              type="button"
              onClick={onToggleSimpleMode}
              className={`px-2.5 py-1.5 rounded-xs transition-all duration-200 text-xs font-semibold hidden sm:flex items-center gap-1.5 border cursor-pointer ${
                isOfficer
                  ? isSimpleMode
                    ? 'bg-saffron-action text-surface-white border-saffron-action shadow-xs'
                    : 'text-surface-white border-surface-white/30 hover:bg-surface-white/10'
                  : isSimpleMode
                  ? 'bg-navy-ink text-surface-white border-navy-ink shadow-xs'
                  : 'text-navy-ink border-slate-300 bg-surface-white hover:bg-slate-50'
              }`}
              title="Toggle Simple High-Accessibility Mode"
            >
              <span className="material-symbols-outlined text-[15px]">
                accessibility_new
              </span>
              <span>{t('header.simple_mode')}</span>
            </button>
          )}

          {/* Top Navigation Log In Button / Active User Badge */}
          {showLoginButton && (
            isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs text-xs font-bold border ${
                    user.role === 'officer'
                      ? 'bg-saffron-action/15 border-saffron-action/40 text-saffron-action'
                      : 'bg-growth-green/10 border-growth-green/30 text-growth-green'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {user.role === 'officer' ? 'badge' : 'person'}
                  </span>
                  <span className="hidden sm:inline">
                    {user.role === 'officer'
                      ? `${t('header.officer')}: ${user.employeeId || 'EMP-4091'}`
                      : `${t('header.citizen')}: ${user.phone ? `+91 ${user.phone}` : (user.name || 'User')}`}
                  </span>
                  <span className="sm:hidden">
                    {user.role === 'officer' ? t('header.officer') : t('header.citizen')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`px-2.5 py-1.5 rounded-xs text-xs font-bold transition-colors flex items-center gap-1 border cursor-pointer ${
                    isOfficer
                      ? 'bg-surface-white/10 text-surface-white hover:bg-surface-white/20 border-surface-white/20'
                      : 'border-slate-300 bg-surface-white text-error hover:bg-error/10'
                  }`}
                  title={t('header.logout')}
                >
                  <span className="material-symbols-outlined text-[14px]">logout</span>
                  <span className="hidden sm:inline">{t('header.logout')}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className={`px-3.5 py-1.5 rounded-xs text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs no-underline border ${
                  isOfficer
                    ? 'bg-surface-white text-navy-ink hover:bg-slate-100 border-white'
                    : 'bg-navy-ink hover:bg-[#072a4d] text-white border-navy-ink'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">lock</span>
                <span>{t('header.login')}</span>
              </Link>
            )
          )}
        </div>
      </header>
    </div>
  );
};

export default Header;
