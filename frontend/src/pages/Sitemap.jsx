import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';

// ─── Highlight helper for search query matches ────────────────────────────────
const HighlightText = ({ text, query }) => {
  if (!query || !text) return <>{text}</>;
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = String(text).split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-amber-200 text-slate-950 px-0.5 rounded-2xs font-semibold not-italic">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
};

// ─── Compact Level 4 Sub-Node (Steps, sub-options, sub-flows) ─────────────────
const Level4Node = ({ icon, titleKey, descKey, to, state, isLast, searchQuery, accentBorder }) => {
  const { t } = useTranslation();
  const title = t(titleKey);
  const desc = descKey ? t(descKey) : '';

  return (
    <div className="relative flex items-center group/l4">
      {/* Sub-branch horizontal connector */}
      <div className="w-4 h-px bg-slate-300 group-hover/l4:bg-navy-ink transition-colors shrink-0" />
      {/* Junction dot */}
      <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover/l4:bg-navy-ink transition-colors -ml-0.5 mr-2 shrink-0" />

      {/* Node chip */}
      <Link
        to={to}
        state={state}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-navy-ink rounded-xs shadow-2xs transition-all duration-150 no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink min-w-[170px] max-w-[240px]"
      >
        <span
          className="material-symbols-outlined text-[13px] text-slate-400 group-hover/l4:text-navy-ink shrink-0"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-slate-800 group-hover/l4:text-navy-ink truncate leading-tight">
            <HighlightText text={title} query={searchQuery} />
          </div>
          {desc && (
            <div className="text-[9px] text-slate-500 truncate leading-tight mt-0.5">
              <HighlightText text={desc} query={searchQuery} />
            </div>
          )}
        </div>
        <span className="material-symbols-outlined text-[11px] text-slate-300 group-hover/l4:text-navy-ink opacity-0 group-hover/l4:opacity-100 transition-opacity shrink-0">
          arrow_forward
        </span>
      </Link>
    </div>
  );
};

// ─── Compact Level 3 Page Node ────────────────────────────────────────────────
const Level3Node = ({
  icon,
  titleKey,
  descKey,
  to,
  state,
  badge,
  children,
  isLast,
  searchQuery,
  accentTheme,
}) => {
  const { t } = useTranslation();
  const title = t(titleKey);
  const desc = descKey ? t(descKey) : '';
  const hasChildren = Boolean(children && children.length > 0);

  return (
    <div className="relative flex flex-col items-start group/l3">
      {/* Row containing horizontal elbow and the Level 3 Card */}
      <div className="flex items-center">
        {/* Horizontal connector from Level 2 spine */}
        <div className="w-5 h-px bg-slate-300 group-hover/l3:bg-navy-ink transition-colors shrink-0" />
        {/* Junction dot */}
        <div className="w-2 h-2 rounded-full bg-slate-300 group-hover/l3:bg-navy-ink transition-colors -ml-1 mr-2 shrink-0 ring-2 ring-white" />

        {/* Level 3 Card Node */}
        <Link
          to={to}
          state={state}
          className="flex items-start gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 hover:border-navy-ink rounded-xs shadow-2xs hover:shadow-xs transition-all duration-150 no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink w-[210px] sm:w-[230px]"
        >
          <div
            className={`w-6 h-6 rounded-xs flex items-center justify-center shrink-0 mt-0.5 ${accentTheme.iconBgLight}`}
          >
            <span
              className={`material-symbols-outlined text-[15px] ${accentTheme.accentText}`}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {icon}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <div className="text-xs font-bold text-navy-ink group-hover/l3:underline truncate leading-tight">
                <HighlightText text={title} query={searchQuery} />
              </div>
            </div>
            {desc && (
              <div className="text-[10px] text-slate-500 line-clamp-1 leading-snug mt-0.5">
                <HighlightText text={desc} query={searchQuery} />
              </div>
            )}
          </div>

          <span className="material-symbols-outlined text-[13px] text-slate-400 group-hover/l3:text-navy-ink shrink-0 self-center">
            arrow_outward
          </span>
        </Link>
      </div>

      {/* Sub-tree branches (Level 4 children) */}
      {hasChildren && (
        <div className="relative ml-[27px] pl-4 pt-2 pb-1 flex flex-col space-y-2">
          {/* Vertical sub-spine */}
          <div className="absolute left-[27px] top-0 bottom-2 w-px bg-slate-200" />
          {children}
        </div>
      )}
    </div>
  );
};

// ─── Main Sitemap Page Component ──────────────────────────────────────────────
export const Sitemap = () => {
  const { t } = useTranslation();
  const [expandedId, setExpandedId] = useState('public');
  const [searchQuery, setSearchQuery] = useState('');

  const sq = searchQuery.trim().toLowerCase();

  // ─── SECTION DEFINITIONS ───────────────────────────────────────────────────
  const sections = useMemo(
    () => [
      {
        id: 'public',
        titleKey: 'sitemap.section_public',
        descKey: 'sitemap.section_public_desc',
        icon: 'public',
        count: 5,
        theme: {
          accentColor: '#15803d',
          accentText: 'text-growth-green',
          borderDefault: 'border-growth-green/40',
          activeBg: 'bg-growth-green text-white border-growth-green',
          badgeActive: 'bg-white/20 text-white',
          badgeDefault: 'bg-growth-green/10 text-growth-green border-growth-green/20',
          iconBgLight: 'bg-growth-green/10',
          iconBgActive: 'bg-white text-growth-green',
          spineColor: 'bg-growth-green',
          canvasBorder: 'border-growth-green/30',
          headerBg: 'bg-growth-green/5 border-growth-green/20',
        },
        items: [
          {
            titleKey: 'sitemap.node_browse_schemes',
            descKey: 'sitemap.node_browse_schemes_desc',
            to: '/schemes',
            icon: 'menu_book',
          },
          {
            titleKey: 'sitemap.node_ai_assistant',
            descKey: 'sitemap.node_ai_assistant_desc',
            to: '/assistant',
            icon: 'smart_toy',
          },
          {
            titleKey: 'sitemap.node_how_it_works',
            descKey: 'sitemap.node_how_it_works_desc',
            to: '/how-it-works',
            icon: 'alt_route',
          },
          {
            titleKey: 'sitemap.node_heatmap',
            descKey: 'sitemap.node_heatmap_desc',
            to: '/',
            icon: 'map',
          },
          {
            titleKey: 'sitemap.node_file_grievance',
            descKey: 'sitemap.node_file_grievance_desc',
            to: '/file-grievance',
            icon: 'edit_note',
            children: [
              {
                titleKey: 'sitemap.node_anonymous_mode',
                descKey: 'sitemap.node_anonymous_mode_desc',
                to: '/file-grievance',
                state: { anonymous: true },
                icon: 'incognito',
              },
            ],
          },
        ],
      },
      {
        id: 'login',
        titleKey: 'sitemap.section_login',
        descKey: 'sitemap.section_login_desc',
        icon: 'lock',
        count: 3,
        theme: {
          accentColor: '#0f172a',
          accentText: 'text-navy-ink',
          borderDefault: 'border-navy-ink/40',
          activeBg: 'bg-navy-ink text-white border-navy-ink',
          badgeActive: 'bg-white/20 text-white',
          badgeDefault: 'bg-navy-ink/10 text-navy-ink border-navy-ink/20',
          iconBgLight: 'bg-navy-ink/10',
          iconBgActive: 'bg-white text-navy-ink',
          spineColor: 'bg-navy-ink',
          canvasBorder: 'border-navy-ink/30',
          headerBg: 'bg-navy-ink/5 border-navy-ink/20',
        },
        items: [
          {
            titleKey: 'sitemap.node_citizen_login',
            descKey: 'sitemap.node_citizen_login_desc',
            to: '/login',
            icon: 'lock_open',
            children: [
              {
                titleKey: 'sitemap.node_auth_methods',
                to: '/login',
                icon: 'badge',
              },
            ],
          },
          {
            titleKey: 'sitemap.node_officer_login',
            descKey: 'sitemap.node_officer_login_desc',
            to: '/login',
            icon: 'admin_panel_settings',
          },
        ],
      },
      {
        id: 'citizen',
        titleKey: 'sitemap.section_citizen',
        descKey: 'sitemap.section_citizen_desc',
        icon: 'account_circle',
        count: 10,
        theme: {
          accentColor: '#0a4d68',
          accentText: 'text-[#0a4d68]',
          borderDefault: 'border-[#0a4d68]/40',
          activeBg: 'bg-[#0a4d68] text-white border-[#0a4d68]',
          badgeActive: 'bg-white/20 text-white',
          badgeDefault: 'bg-[#0a4d68]/10 text-[#0a4d68] border-[#0a4d68]/20',
          iconBgLight: 'bg-[#0a4d68]/10',
          iconBgActive: 'bg-white text-[#0a4d68]',
          spineColor: 'bg-[#0a4d68]',
          canvasBorder: 'border-[#0a4d68]/30',
          headerBg: 'bg-[#0a4d68]/5 border-[#0a4d68]/20',
        },
        items: [
          {
            titleKey: 'sitemap.node_citizen_dashboard',
            descKey: 'sitemap.node_citizen_dashboard_desc',
            to: '/profile',
            icon: 'dashboard',
          },
          {
            titleKey: 'sitemap.node_track_grievance',
            descKey: 'sitemap.node_track_grievance_desc',
            to: '/track',
            icon: 'track_changes',
          },
          {
            titleKey: 'sitemap.node_file_grievance',
            descKey: 'sitemap.node_file_grievance_desc',
            to: '/file-grievance',
            icon: 'assignment',
            children: [
              { titleKey: 'sitemap.node_step1', to: '/file-grievance', icon: 'filter_1' },
              { titleKey: 'sitemap.node_step2', to: '/file-grievance', icon: 'filter_2' },
              { titleKey: 'sitemap.node_step3', to: '/file-grievance', icon: 'filter_3' },
              { titleKey: 'sitemap.node_step4', to: '/file-grievance', icon: 'filter_4' },
            ],
          },
          {
            titleKey: 'sitemap.node_nearest_office',
            descKey: 'sitemap.node_nearest_office_desc',
            to: '/nearest-nodal',
            icon: 'location_city',
          },
          {
            titleKey: 'sitemap.node_profile',
            descKey: 'sitemap.node_profile_desc',
            to: '/profile',
            icon: 'person',
            children: [
              { titleKey: 'sitemap.node_my_grievances', to: '/profile', icon: 'list_alt' },
              { titleKey: 'sitemap.node_saved_schemes', to: '/profile', icon: 'bookmark' },
              { titleKey: 'sitemap.node_logout', to: '/login', icon: 'logout' },
            ],
          },
        ],
      },
      {
        id: 'officer',
        titleKey: 'sitemap.section_officer',
        descKey: 'sitemap.section_officer_desc',
        icon: 'shield_person',
        count: 3,
        theme: {
          accentColor: '#4a1a7a',
          accentText: 'text-[#4a1a7a]',
          borderDefault: 'border-[#4a1a7a]/40',
          activeBg: 'bg-[#4a1a7a] text-white border-[#4a1a7a]',
          badgeActive: 'bg-white/20 text-white',
          badgeDefault: 'bg-[#4a1a7a]/10 text-[#4a1a7a] border-[#4a1a7a]/20',
          iconBgLight: 'bg-[#4a1a7a]/10',
          iconBgActive: 'bg-white text-[#4a1a7a]',
          spineColor: 'bg-[#4a1a7a]',
          canvasBorder: 'border-[#4a1a7a]/30',
          headerBg: 'bg-[#4a1a7a]/5 border-[#4a1a7a]/20',
        },
        items: [
          {
            titleKey: 'sitemap.node_officer_dashboard',
            descKey: 'sitemap.node_officer_dashboard_desc',
            to: '/officer-dashboard',
            icon: 'view_quilt',
          },
          {
            titleKey: 'sitemap.node_queue_filters',
            descKey: 'sitemap.node_officer_dashboard_desc',
            to: '/officer-dashboard',
            icon: 'filter_list',
          },
          {
            titleKey: 'sitemap.node_analytics',
            descKey: 'sitemap.node_officer_dashboard_desc',
            to: '/officer-dashboard',
            icon: 'bar_chart',
          },
        ],
      },
      {
        id: 'info',
        titleKey: 'sitemap.section_info',
        descKey: 'sitemap.section_info_desc',
        icon: 'info',
        count: 7,
        theme: {
          accentColor: '#0d7a6e',
          accentText: 'text-[#0d7a6e]',
          borderDefault: 'border-[#0d7a6e]/40',
          activeBg: 'bg-[#0d7a6e] text-white border-[#0d7a6e]',
          badgeActive: 'bg-white/20 text-white',
          badgeDefault: 'bg-[#0d7a6e]/10 text-[#0d7a6e] border-[#0d7a6e]/20',
          iconBgLight: 'bg-[#0d7a6e]/10',
          iconBgActive: 'bg-white text-[#0d7a6e]',
          spineColor: 'bg-[#0d7a6e]',
          canvasBorder: 'border-[#0d7a6e]/30',
          headerBg: 'bg-[#0d7a6e]/5 border-[#0d7a6e]/20',
        },
        items: [
          {
            titleKey: 'sitemap.node_about',
            descKey: 'sitemap.node_about_desc',
            to: '/about',
            icon: 'nature_people',
          },
          {
            titleKey: 'sitemap.node_faq',
            descKey: 'sitemap.node_faq_desc',
            to: '/how-it-works',
            icon: 'help_center',
          },
          {
            titleKey: 'sitemap.node_contact',
            descKey: 'sitemap.node_contact_desc',
            to: '/',
            icon: 'support_agent',
          },
          {
            titleKey: 'sitemap.node_terms',
            to: '/',
            icon: 'gavel',
          },
          {
            titleKey: 'sitemap.node_privacy',
            to: '/',
            icon: 'security',
          },
          {
            titleKey: 'sitemap.node_accessibility',
            to: '/',
            icon: 'accessibility_new',
          },
          {
            titleKey: 'sitemap.title',
            to: '/sitemap',
            icon: 'account_tree',
          },
        ],
      },
    ],
    []
  );

  // ─── Search Auto-Expansion Logic ──────────────────────────────────────────
  // Check if a section has search matches
  const sectionHasMatch = (sec) => {
    if (!sq) return false;
    const secTitle = t(sec.titleKey).toLowerCase();
    const secDesc = sec.descKey ? t(sec.descKey).toLowerCase() : '';
    if (secTitle.includes(sq) || secDesc.includes(sq)) return true;

    return sec.items.some((item) => {
      const itemTitle = t(item.titleKey).toLowerCase();
      const itemDesc = item.descKey ? t(item.descKey).toLowerCase() : '';
      if (itemTitle.includes(sq) || itemDesc.includes(sq)) return true;
      if (item.children) {
        return item.children.some((child) => {
          const childTitle = t(child.titleKey).toLowerCase();
          const childDesc = child.descKey ? t(child.descKey).toLowerCase() : '';
          return childTitle.includes(sq) || childDesc.includes(sq);
        });
      }
      return false;
    });
  };

  // If search query changes, automatically switch to the first matching section
  useEffect(() => {
    if (sq) {
      const firstMatching = sections.find((s) => sectionHasMatch(s));
      if (firstMatching && expandedId !== firstMatching.id) {
        setExpandedId(firstMatching.id);
      }
    }
  }, [sq]);

  // Handle manual category toggle
  const handleToggle = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  // Active section data
  const activeSection = sections.find((s) => s.id === expandedId);
  const activeIndex = sections.findIndex((s) => s.id === expandedId);

  // Percentage position of active column center for the connector line
  // 5 columns: centers are at 10%, 30%, 50%, 70%, 90%
  const columnCenters = [10, 30, 50, 70, 90];
  const activeCenterPercent = activeIndex >= 0 ? columnCenters[activeIndex] : 50;

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container selection:text-on-primary-container">
      <Header showUtilityBar={true} showLanguageSelector={true} showSimpleMode={true} />

      <main id="main-content" className="flex-1 w-full max-w-[1350px] mx-auto px-3 sm:px-6 md:px-8 py-5 md:py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5">
          <Link to="/" className="hover:underline text-navy-ink font-semibold flex items-center gap-1 no-underline">
            <span className="material-symbols-outlined text-[14px]">home</span>
            <span>{t('sitemap.breadcrumb_home')}</span>
          </Link>
          <span className="material-symbols-outlined text-[12px] text-slate-400">chevron_right</span>
          <span className="text-slate-800 font-bold">{t('sitemap.breadcrumb_current')}</span>
        </nav>

        {/* Header Banner with Search */}
        <section className="w-full bg-surface-white border border-slate-300 border-t-4 border-t-navy-ink p-4 sm:p-6 shadow-2xs mb-6 rounded-xs">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-navy-ink/5 border border-navy-ink/20 text-navy-ink text-[10px] font-bold tracking-wider uppercase mb-1.5 rounded-2xs">
                <span className="material-symbols-outlined text-[13px] text-saffron-action">account_tree</span>
                <span>Visual Information Architecture</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl text-navy-ink font-bold leading-tight">
                {t('sitemap.title')}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">{t('sitemap.subtitle')}</p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80 shrink-0">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[16px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('sitemap.search_placeholder')}
                className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-300 focus:bg-white focus:border-navy-ink text-xs text-slate-800 rounded-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-navy-ink transition-colors"
                aria-label="Search sitemap"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
                  aria-label="Clear search"
                >
                  <span className="material-symbols-outlined text-[15px]">close</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Navigation Shortcuts */}
          <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider mr-1">
              {t('sitemap.quick_nav_title')}:
            </span>
            <Link
              to="/schemes"
              className="px-3 py-1 bg-white border border-growth-green/40 text-growth-green hover:bg-growth-green hover:text-white font-bold text-xs rounded-2xs no-underline shadow-2xs flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">menu_book</span> Find a Scheme
            </Link>
            <Link
              to="/file-grievance"
              className="px-3 py-1 bg-white border border-saffron-action/40 text-saffron-action hover:bg-saffron-action hover:text-white font-bold text-xs rounded-2xs no-underline shadow-2xs flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">edit_note</span> File a Grievance
            </Link>
            <Link
              to="/track"
              className="px-3 py-1 bg-white border border-navy-ink/40 text-navy-ink hover:bg-navy-ink hover:text-white font-bold text-xs rounded-2xs no-underline shadow-2xs flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">track_changes</span> Track Grievance
            </Link>
            <Link
              to="/assistant"
              className="px-3 py-1 bg-white border border-[#5c3df5]/40 text-[#5c3df5] hover:bg-[#5c3df5] hover:text-white font-bold text-xs rounded-2xs no-underline shadow-2xs flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">smart_toy</span> Ask AI Guide
            </Link>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════════
            DESKTOP VISUAL SITEMAP TREE (md and above)
        ════════════════════════════════════════════════════════════════════════ */}
        <div className="hidden md:block">
          <div className="bg-surface-white border border-slate-300 rounded-sm p-6 lg:p-8 shadow-2xs">
            {/* Tree Instruction / Hint */}
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-6 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-saffron-action animate-pulse" />
                <span className="font-medium">
                  Interactive Hierarchical Tree Diagram • Click any category node to expand its local branch
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-2xs bg-navy-ink inline-block" /> Root (Level 1)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-2xs border-2 border-navy-ink inline-block" /> Category (Level 2)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-2xs bg-slate-100 border border-slate-300 inline-block" /> Page (Level 3/4)
                </span>
              </div>
            </div>

            {/* ─── LEVEL 1: ROOT NODE (HOME) ─────────────────────────────────── */}
            <div className="flex flex-col items-center">
              <Link
                to="/"
                className="group relative flex items-center gap-3 px-6 py-2.5 bg-navy-ink text-white border-2 border-saffron-action rounded-xs shadow-xs hover:bg-navy-ink/90 transition-all no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-action"
                title="Go to Home Page"
              >
                <div className="w-8 h-8 rounded-2xs bg-saffron-action/20 border border-saffron-action/40 flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-saffron-action text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    account_balance
                  </span>
                </div>
                <div className="text-left">
                  <div className="font-serif text-sm font-bold tracking-wide text-white flex items-center gap-1.5">
                    <span>{t('sitemap.root_home')}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 bg-saffron-action text-white rounded-2xs uppercase">
                      Root
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-sans">{t('sitemap.root_home_desc')}</div>
                </div>
                <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-[14px] ml-1">
                  open_in_new
                </span>
              </Link>

              {/* ─── TRUNK CONNECTORS (Root to 5 Categories) ─────────────────── */}
              {/* Vertical connector stem from Home root */}
              <div className="relative flex flex-col items-center" style={{ height: 28 }}>
                <div className="w-0.5 bg-navy-ink/50 h-full" />
                {/* Central junction dot */}
                <div className="absolute bottom-0 w-2.5 h-2.5 rounded-full bg-navy-ink ring-2 ring-white" />
              </div>

              {/* Horizontal Trunk Bar spanning all 5 columns */}
              <div className="relative w-full">
                {/* Horizontal trunk line from col 1 center (10%) to col 5 center (90%) */}
                <div
                  className="absolute top-0 h-0.5 bg-navy-ink/40"
                  style={{ left: '10%', right: '10%' }}
                />

                {/* 5-column Category Grid */}
                <div className="grid grid-cols-5 gap-3 lg:gap-4 w-full pt-0">
                  {sections.map((sec, idx) => {
                    const isExp = expandedId === sec.id;
                    const hasMatch = sectionHasMatch(sec);
                    const isMuted = sq && !hasMatch;

                    return (
                      <div
                        key={sec.id}
                        className={`flex flex-col items-center transition-opacity duration-200 ${
                          isMuted ? 'opacity-30 pointer-events-none' : ''
                        }`}
                      >
                        {/* Vertical branch drop from horizontal trunk to category card */}
                        <div className="relative flex flex-col items-center" style={{ height: 24 }}>
                          {/* Junction point on horizontal trunk */}
                          <div className="w-2 h-2 rounded-full bg-navy-ink/70 ring-2 ring-white -mt-1" />
                          {/* Vertical drop line */}
                          <div className="w-0.5 bg-navy-ink/40 h-full" />
                          {/* Small downward pointer */}
                          <div className="w-1.5 h-1.5 rotate-45 border-r-2 border-b-2 border-navy-ink/60 -mb-0.5" />
                        </div>

                        {/* ─── LEVEL 2: MAJOR CATEGORY NODE ──────────────────── */}
                        <button
                          type="button"
                          onClick={() => handleToggle(sec.id)}
                          className={`group relative flex items-center gap-2.5 p-3 w-full border-2 rounded-xs transition-all duration-200 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink min-h-[76px] ${
                            isExp
                              ? `${sec.theme.activeBg} shadow-sm ring-2 ring-navy-ink/20`
                              : `bg-white hover:bg-slate-50/80 ${sec.theme.borderDefault} hover:border-navy-ink shadow-2xs`
                          }`}
                          aria-expanded={isExp}
                        >
                          {/* Icon Container */}
                          <div
                            className={`w-9 h-9 rounded-xs flex items-center justify-center shrink-0 transition-colors ${
                              isExp ? sec.theme.iconBgActive : `${sec.theme.iconBgLight} ${sec.theme.accentText}`
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-[19px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              {sec.icon}
                            </span>
                          </div>

                          {/* Node Text Content */}
                          <div className="min-w-0 flex-1">
                            <div
                              className={`font-serif text-[12px] lg:text-[13px] font-bold leading-tight line-clamp-1 ${
                                isExp ? 'text-white' : 'text-navy-ink'
                              }`}
                            >
                              <HighlightText text={t(sec.titleKey)} query={searchQuery} />
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded-2xs border ${
                                  isExp
                                    ? `${sec.theme.badgeActive} border-transparent`
                                    : sec.theme.badgeDefault
                                }`}
                              >
                                {sec.count} {sec.count === 1 ? 'page' : 'pages'}
                              </span>
                            </div>
                          </div>

                          {/* Expand/Collapse Toggle Indicator */}
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200 ${
                              isExp
                                ? 'bg-white text-navy-ink border-white rotate-180'
                                : 'bg-slate-100 text-slate-600 border-slate-300 group-hover:border-navy-ink'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[12px]">expand_more</span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ─── LEVEL 3 & 4: EXPANDED BRANCH TREE CANVAS ──────────────────── */}
            {activeSection && (
              <div className="mt-0 pt-0 relative transition-all duration-300">
                {/* Vertical stem dropping from the active column down into the canvas */}
                <div className="relative w-full" style={{ height: 28 }}>
                  <div
                    className="absolute top-0 w-0.5 bg-navy-ink/40"
                    style={{
                      left: `${activeCenterPercent}%`,
                      height: '100%',
                      transform: 'translateX(-50%)',
                    }}
                  />
                  <div
                    className="absolute bottom-0 w-2.5 h-2.5 rounded-full bg-navy-ink ring-2 ring-white"
                    style={{
                      left: `${activeCenterPercent}%`,
                      transform: 'translateX(-50%)',
                    }}
                  />
                </div>

                {/* Tree Branch Container Box */}
                <div
                  className={`bg-slate-50/70 border ${activeSection.theme.canvasBorder} rounded-xs p-5 lg:p-6 shadow-2xs relative`}
                >
                  {/* Branch Banner Header */}
                  <div
                    className={`flex items-center justify-between p-3 rounded-xs border mb-6 ${activeSection.theme.headerBg}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-xs flex items-center justify-center shrink-0 ${activeSection.theme.activeBg}`}
                      >
                        <span
                          className="material-symbols-outlined text-[16px] text-white"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          {activeSection.icon}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-serif text-sm font-bold text-navy-ink">
                            {t(activeSection.titleKey)}
                          </h2>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 bg-white border border-slate-300 text-slate-600 rounded-2xs font-semibold">
                            Level 2 Subtree Branch
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">{t(activeSection.descKey)}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(null)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-navy-ink bg-white border border-slate-300 hover:border-slate-400 rounded-2xs cursor-pointer shadow-2xs flex items-center gap-1 transition-colors"
                      title="Collapse this branch"
                    >
                      <span className="material-symbols-outlined text-[13px]">unfold_less</span>
                      <span>Collapse Branch</span>
                    </button>
                  </div>

                  {/* Hierarchical Tree Grid / Spines */}
                  <div className="relative pl-6">
                    {/* Main vertical tree spine for this category */}
                    <div
                      className="absolute left-6 top-3 bottom-6 w-0.5 bg-slate-300"
                      style={{ transform: 'translateX(-50%)' }}
                    />

                    {/* Children rows */}
                    <div className="space-y-4">
                      {activeSection.items.map((item, itemIdx) => {
                        const itemTitle = t(item.titleKey);
                        const itemDesc = item.descKey ? t(item.descKey) : '';
                        const hasMatchingChild =
                          item.children &&
                          item.children.some(
                            (c) =>
                              t(c.titleKey).toLowerCase().includes(sq) ||
                              (c.descKey && t(c.descKey).toLowerCase().includes(sq))
                          );
                        const isMatch =
                          !sq ||
                          itemTitle.toLowerCase().includes(sq) ||
                          itemDesc.toLowerCase().includes(sq) ||
                          hasMatchingChild;

                        return (
                          <div
                            key={itemIdx}
                            className={`transition-opacity duration-200 ${!isMatch ? 'opacity-30' : ''}`}
                          >
                            <Level3Node
                              icon={item.icon}
                              titleKey={item.titleKey}
                              descKey={item.descKey}
                              to={item.to}
                              state={item.state}
                              searchQuery={sq}
                              accentTheme={activeSection.theme}
                              isLast={itemIdx === activeSection.items.length - 1}
                            >
                              {item.children &&
                                item.children.map((child, childIdx) => {
                                  return (
                                    <Level4Node
                                      key={childIdx}
                                      icon={child.icon}
                                      titleKey={child.titleKey}
                                      descKey={child.descKey}
                                      to={child.to}
                                      state={child.state}
                                      searchQuery={sq}
                                      accentBorder={activeSection.theme.borderDefault}
                                      isLast={childIdx === item.children.length - 1}
                                    />
                                  );
                                })}
                            </Level3Node>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* When all branches are collapsed hint */}
            {!activeSection && (
              <div className="mt-8 py-8 text-center bg-slate-50/80 border border-dashed border-slate-300 rounded-xs">
                <span className="material-symbols-outlined text-slate-400 text-[28px]">touch_app</span>
                <p className="text-xs font-semibold text-slate-700 mt-1">
                  All branches currently collapsed
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Click any of the 5 major category nodes above to expand its child tree.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            MOBILE / TABLET VERTICAL HIERARCHICAL TREE (< md)
        ════════════════════════════════════════════════════════════════════════ */}
        <div className="block md:hidden">
          <div className="bg-surface-white border border-slate-300 rounded-xs p-4 shadow-2xs">
            {/* Level 1: Home Node */}
            <div className="flex flex-col items-start mb-1">
              <Link
                to="/"
                className="flex items-center gap-2.5 px-4 py-2.5 bg-navy-ink text-white border border-saffron-action rounded-xs no-underline shadow-2xs w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-action"
              >
                <div className="w-7 h-7 rounded-2xs bg-saffron-action/20 border border-saffron-action/40 flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-saffron-action text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    account_balance
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-serif text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{t('sitemap.root_home')}</span>
                    <span className="text-[8px] font-mono px-1 py-0.2 bg-saffron-action text-white rounded-2xs uppercase">
                      Root
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">{t('sitemap.root_home_desc')}</div>
                </div>
                <span className="material-symbols-outlined text-slate-300 text-[14px]">open_in_new</span>
              </Link>
            </div>

            {/* Vertical Hierarchical Spine */}
            <div className="relative ml-4 pl-4 pt-3 space-y-3">
              {/* Continuous vertical tree trunk */}
              <div className="absolute left-0 top-0 bottom-4 w-0.5 bg-navy-ink/30" />

              {sections.map((sec, idx) => {
                const isExp = expandedId === sec.id;
                const hasMatch = sectionHasMatch(sec);
                const isMuted = sq && !hasMatch;

                return (
                  <div
                    key={sec.id}
                    className={`relative flex flex-col items-start transition-opacity ${
                      isMuted ? 'opacity-30' : ''
                    }`}
                  >
                    {/* Horizontal elbow connector from vertical trunk to category button */}
                    <div className="absolute -left-4 top-4 w-4 h-0.5 bg-navy-ink/30" />
                    <div className="absolute -left-4 top-3.5 w-1.5 h-1.5 rounded-full bg-navy-ink ring-2 ring-white" />

                    {/* Category Button */}
                    <button
                      type="button"
                      onClick={() => handleToggle(sec.id)}
                      className={`flex items-center gap-2.5 p-2.5 w-full border rounded-xs transition-colors cursor-pointer text-left ${
                        isExp
                          ? `${sec.theme.activeBg} shadow-2xs`
                          : `bg-slate-50 hover:bg-slate-100 ${sec.theme.borderDefault} text-navy-ink`
                      }`}
                      aria-expanded={isExp}
                    >
                      <div
                        className={`w-7 h-7 rounded-xs flex items-center justify-center shrink-0 ${
                          isExp ? sec.theme.iconBgActive : `${sec.theme.iconBgLight} ${sec.theme.accentText}`
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          {sec.icon}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div
                          className={`font-serif text-xs font-bold truncate ${
                            isExp ? 'text-white' : 'text-navy-ink'
                          }`}
                        >
                          <HighlightText text={t(sec.titleKey)} query={searchQuery} />
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`text-[9px] font-mono font-semibold px-1 py-0.2 rounded-2xs border ${
                              isExp ? `${sec.theme.badgeActive} border-transparent` : sec.theme.badgeDefault
                            }`}
                          >
                            {sec.count} pages
                          </span>
                        </div>
                      </div>

                      <span
                        className={`material-symbols-outlined text-[16px] transition-transform duration-200 ${
                          isExp ? 'rotate-180 text-white' : 'text-slate-500'
                        }`}
                      >
                        expand_more
                      </span>
                    </button>

                    {/* Expanded Mobile Children Subtree */}
                    {isExp && (
                      <div className="relative ml-3 pl-3 pt-2 pb-1 space-y-2 w-full">
                        {/* Sub-spine for Level 3 items */}
                        <div className="absolute left-0 top-0 bottom-2 w-0.5 bg-slate-300" />

                        {sec.items.map((item, itemIdx) => {
                          const itemTitle = t(item.titleKey);
                          const itemDesc = item.descKey ? t(item.descKey) : '';

                          return (
                            <div key={itemIdx} className="relative flex flex-col items-start">
                              {/* Horizontal connector to Level 3 item */}
                              <div className="absolute -left-3 top-3.5 w-3 h-px bg-slate-300" />
                              <div className="absolute -left-3 top-3 w-1.5 h-1.5 rounded-full bg-slate-400" />

                              <Link
                                to={item.to}
                                state={item.state}
                                className="flex items-start gap-2 p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xs no-underline shadow-2xs w-full focus:outline-none focus-visible:ring-1 focus-visible:ring-navy-ink"
                              >
                                <span
                                  className="material-symbols-outlined text-[15px] text-slate-500 shrink-0 mt-0.5"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  {item.icon}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="text-[11px] font-bold text-navy-ink leading-tight">
                                    <HighlightText text={itemTitle} query={searchQuery} />
                                  </div>
                                  {itemDesc && (
                                    <div className="text-[9px] text-slate-500 truncate leading-snug mt-0.5">
                                      <HighlightText text={itemDesc} query={searchQuery} />
                                    </div>
                                  )}
                                </div>
                                <span className="material-symbols-outlined text-[12px] text-slate-400 shrink-0 self-center">
                                  arrow_forward
                                </span>
                              </Link>

                              {/* Level 4 sub-items */}
                              {item.children && item.children.length > 0 && (
                                <div className="relative ml-4 pl-3 pt-1.5 space-y-1.5 w-full">
                                  <div className="absolute left-0 top-0 bottom-1 w-px bg-slate-200" />
                                  {item.children.map((child, cIdx) => (
                                    <div key={cIdx} className="relative flex items-center">
                                      <div className="absolute -left-3 top-1/2 w-3 h-px bg-slate-200" />
                                      <Link
                                        to={child.to}
                                        state={child.state}
                                        className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 hover:bg-white border border-slate-200 rounded-2xs no-underline text-[10px] text-slate-700 hover:text-navy-ink font-medium w-full"
                                      >
                                        <span
                                          className="material-symbols-outlined text-[12px] text-slate-400"
                                          style={{ fontVariationSettings: "'FILL' 1" }}
                                        >
                                          {child.icon}
                                        </span>
                                        <span className="truncate flex-1">
                                          <HighlightText text={t(child.titleKey)} query={searchQuery} />
                                        </span>
                                        <span className="material-symbols-outlined text-[10px] text-slate-400">
                                          chevron_right
                                        </span>
                                      </Link>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Search empty state */}
        {sq && !sections.some((s) => sectionHasMatch(s)) && (
          <div className="text-center mt-6 py-8 bg-white border border-slate-200 rounded-xs shadow-2xs">
            <span className="material-symbols-outlined text-slate-300 text-[36px]">search_off</span>
            <p className="text-xs font-semibold text-slate-700 mt-2">{t('sitemap.search_no_results')}</p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-2 text-xs text-navy-ink font-bold hover:underline cursor-pointer"
            >
              Clear search query
            </button>
          </div>
        )}

        <div className="h-8" />
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
};

export default Sitemap;
