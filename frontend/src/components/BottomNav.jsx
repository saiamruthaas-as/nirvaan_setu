import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Icon SVGs for each tab
 */
const NavIcon = ({ name, active }) => {
  const iconProps = {
    className: `w-5 h-5 transition-transform duration-150 ${active ? 'scale-105' : ''}`,
    fill: active ? 'currentColor' : 'none',
    stroke: 'currentColor',
    strokeWidth: active ? '2' : '1.8',
    viewBox: '0 0 24 24',
  };

  switch (name) {
    case 'home':
      return (
        <svg {...iconProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      );
    case 'track':
    case 'analytics':
      return (
        <svg {...iconProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      );
    case 'schemes':
    case 'description':
      return (
        <svg {...iconProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      );
    case 'assistant':
    case 'chat':
      return (
        <svg {...iconProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
          />
        </svg>
      );
    case 'profile':
    case 'person':
      return (
        <svg {...iconProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      );
    default:
      return (
        <span className="material-symbols-outlined text-[20px]" data-icon={name}>
          {name}
        </span>
      );
  }
};

/**
 * BottomNav Component
 *
 * Uses react-i18next translation keys for all mobile tab labels.
 */
export const BottomNav = ({ className = '' }) => {
  const { t } = useTranslation();
  const location = useLocation();

  const tabs = [
    { id: 'home',      label: t('nav.home'),      icon: 'home',        to: '/' },
    { id: 'track',     label: t('nav.track'),     icon: 'analytics',   to: '/track' },
    { id: 'schemes',   label: t('nav.schemes'),   icon: 'schemes',     to: '/schemes' },
    { id: 'assistant', label: t('nav.assistant'), icon: 'assistant',   to: '/assistant' },
    { id: 'profile',   label: t('nav.profile'),   icon: 'person',      to: '/profile' },
  ];

  // Determine active tab from URL
  const activeTab = (() => {
    const path = location.pathname;
    if (path === '/') return 'home';
    const match = tabs.find(
      (t) => t.to !== '/' && path.startsWith(t.to)
    );
    return match ? match.id : 'home';
  })();

  return (
    <nav
      aria-label="Mobile Navigation"
      className={`md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-16 px-2 bg-white border-t border-gray-200 shadow-sm ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Link
            key={tab.id}
            to={tab.to}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-2 rounded-xl transition-all duration-150 no-underline ${
              isActive
                ? 'text-navy-ink font-bold'
                : 'text-gray-500 font-medium hover:text-navy-ink'
            }`}
          >
            <NavIcon name={tab.icon} active={isActive} />
            <span className={`text-[10px] leading-tight mt-1 tracking-tight ${isActive ? 'text-navy-ink font-bold' : 'text-gray-500'}`}>
              {tab.label}
            </span>
            {isActive && (
              <span className="absolute bottom-0 w-8 h-0.5 bg-navy-ink rounded-t-full" />
            )}
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;
