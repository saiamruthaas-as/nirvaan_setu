import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { Card, CardIconStamp } from '../components/Card';
import { useAuth } from '../context/AuthContext';

/**
 * 17 Verified Real Government Schemes Dataset
 */
export const MOCK_SCHEMES = [
  {
    id: 'pm-kisan',
    title: 'PM-KISAN Samman Nidhi',
    category: 'Agriculture',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    state: 'All India',
    benefit: '₹6,000 / year',
    benefitColor: 'text-growth-green',
    benefitDescription: 'Direct income support of ₹6,000 per year transferred in 3 equal installments into bank accounts.',
    eligibility: [
      'Small and marginal landholding farmer families',
      'Valid Aadhaar linked to active bank account',
      'Subject to standard tax-payer exclusion criteria',
    ],
    accent: 'green',
    icon: 'agriculture',
    learnMoreUrl: 'https://pmkisan.gov.in/',
  },
  {
    id: 'pmay-u',
    title: 'Pradhan Mantri Awas Yojana (PMAY-U)',
    category: 'Housing',
    ministry: 'Ministry of Housing and Urban Affairs',
    state: 'All India',
    benefit: 'Up to ₹2.67 Lakh subsidy',
    benefitColor: 'text-navy-ink',
    benefitDescription: 'Interest subsidy and direct financial grant for building or buying an urban pucca house.',
    eligibility: [
      'EWS / LIG / MIG household income brackets',
      'Beneficiary family must not own a pucca house in India',
      'Female head of household co-ownership preferred',
    ],
    accent: 'navy',
    icon: 'home',
    learnMoreUrl: 'https://pmay-urban.gov.in/',
  },
  {
    id: 'pmay-g',
    title: 'Pradhan Mantri Awas Yojana - Gramin (PMAY-G)',
    category: 'Housing',
    ministry: 'Ministry of Rural Development',
    state: 'All India',
    benefit: '₹1.20 - ₹1.30 Lakh assistance',
    benefitColor: 'text-navy-ink',
    benefitDescription: 'Direct financial assistance for constructing a disaster-resilient pucca house in rural areas.',
    eligibility: [
      'Houseless or living in zero/one/two room kutcha houses (SECC list)',
      'Priority for SC/ST, widows, and disabled persons',
      'Must have verified rural land/site',
    ],
    accent: 'navy',
    icon: 'cottage',
    learnMoreUrl: 'https://pmayg.nic.in/',
  },
  {
    id: 'pm-jay',
    title: 'Ayushman Bharat (PM-JAY)',
    category: 'Health',
    ministry: 'Ministry of Health and Family Welfare',
    state: 'All India',
    benefit: '₹5 Lakh / family / year',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'Cashless hospitalisation coverage for secondary and tertiary care across 29,000+ empanelled hospitals.',
    eligibility: [
      'Deprived households identified in SECC 2011 database',
      'All senior citizens aged 70+ (expanded Ayushman card)',
      'No restriction on family size, age, or gender',
    ],
    accent: 'saffron',
    icon: 'health_and_safety',
    learnMoreUrl: 'https://pmjay.gov.in/',
  },
  {
    id: 'pm-ujjwala',
    title: 'Pradhan Mantri Ujjwala Yojana (PMUY 2.0)',
    category: 'Sanitation & Energy',
    ministry: 'Ministry of Petroleum and Natural Gas',
    state: 'All India',
    benefit: 'Free LPG Connection + First Refill',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'Deposit-free LPG connection, free stove, first refill, and targeted domestic cylinder subsidies.',
    eligibility: [
      'Adult woman from BPL / SC / ST / deprived rural household',
      'No existing LPG cylinder connection in the household',
      'Valid Aadhaar and active bank account',
    ],
    accent: 'saffron',
    icon: 'local_gas_station',
    learnMoreUrl: 'https://www.pmuy.gov.in/',
  },
  {
    id: 'sukanya-samriddhi',
    title: 'Sukanya Samriddhi Yojana (SSY)',
    category: 'Women & Child',
    ministry: 'Ministry of Finance / Dept of Posts',
    state: 'All India',
    benefit: '8.2% Compound Interest + Tax-Free',
    benefitColor: 'text-growth-green',
    benefitDescription: 'High-interest government small savings scheme dedicated to the education and marriage of the girl child.',
    eligibility: [
      'Girl child below 10 years of age at account opening',
      'Maximum two accounts per family (one per girl child)',
      'Minimum deposit ₹250 up to ₹1.5 Lakh per financial year',
    ],
    accent: 'green',
    icon: 'savings',
    learnMoreUrl: 'https://www.indiapost.gov.in/Financial/pages/content/sukanya-samriddhi-account.aspx',
  },
  {
    id: 'pm-mudra',
    title: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    category: 'MSME & Business',
    ministry: 'Ministry of Finance',
    state: 'All India',
    benefit: 'Collateral-free loans up to ₹20 Lakh',
    benefitColor: 'text-navy-ink',
    benefitDescription: 'Affordable business credit across Shishu (up to ₹50k), Kishore (up to ₹5L), and Tarun (up to ₹20L) tiers.',
    eligibility: [
      'Non-corporate small & micro enterprises, artisans, shopkeepers',
      'New or expanding service, trading, or manufacturing units',
      'Clean repayment credit record without default',
    ],
    accent: 'navy',
    icon: 'storefront',
    learnMoreUrl: 'https://www.mudra.org.in/',
  },
  {
    id: 'atal-pension',
    title: 'Atal Pension Yojana (APY)',
    category: 'Senior Citizens',
    ministry: 'Ministry of Finance / PFRDA',
    state: 'All India',
    benefit: 'Guaranteed ₹1,000 - ₹5,000 / month',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'Government-guaranteed monthly lifetime pension post age 60 for unorganised sector workers.',
    eligibility: [
      'Indian citizen aged between 18 and 40 years',
      'Active savings bank account with auto-debit facility',
      'Must not be an income tax payer',
    ],
    accent: 'saffron',
    icon: 'elderly',
    learnMoreUrl: 'https://www.npscra.nsdl.co.in/atal-pension-yojana.php',
  },
  {
    id: 'pm-jandhan',
    title: 'Pradhan Mantri Jan Dhan Yojana (PMJDY)',
    category: 'Financial Inclusion',
    ministry: 'Ministry of Finance',
    state: 'All India',
    benefit: 'Zero Balance + ₹2 Lakh Insurance',
    benefitColor: 'text-growth-green',
    benefitDescription: 'Universal banking access with zero minimum balance requirement, free RuPay debit card, and ₹10k overdraft.',
    eligibility: [
      'Any Indian resident aged 10 years or older',
      'Valid basic KYC document (Aadhaar, Voter ID, NREGA job card)',
      'Individual not possessing any previous bank account',
    ],
    accent: 'green',
    icon: 'account_balance',
    learnMoreUrl: 'https://pmjdy.gov.in/',
  },
  {
    id: 'pm-fasal-bima',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'Agriculture',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    state: 'All India',
    benefit: 'Comprehensive crop loss cover',
    benefitColor: 'text-growth-green',
    benefitDescription: 'Subsidised crop insurance with farmer premiums capped at 1.5% to 2% covering yield loss and natural perils.',
    eligibility: [
      'All farmers cultivating notified crops in notified areas',
      'Sharecroppers and tenant farmers are eligible',
      'Sowing within notified seasonal cutoff dates',
    ],
    accent: 'green',
    icon: 'eco',
    learnMoreUrl: 'https://pmfby.gov.in/',
  },
  {
    id: 'pmkvy-skills',
    title: 'Skill India / PMKVY 4.0',
    category: 'Employment',
    ministry: 'Ministry of Skill Development and Entrepreneurship',
    state: 'All India',
    benefit: 'Free Skill Training & Certification',
    benefitColor: 'text-navy-ink',
    benefitDescription: 'Industry-aligned technical skill certification, monetary incentives, and job placement assistance.',
    eligibility: [
      'Unemployed youth or school/college dropouts aged 15-45',
      'Valid Aadhaar and bank account',
      'Citizen of India with intent to undergo vocational training',
    ],
    accent: 'navy',
    icon: 'work',
    learnMoreUrl: 'https://www.pmkvyofficial.org/',
  },
  {
    id: 'swachh-bharat',
    title: 'Swachh Bharat Mission (SBM - IHHL)',
    category: 'Sanitation & Energy',
    ministry: 'Ministry of Jal Shakti / MoHUA',
    state: 'All India',
    benefit: '₹12,000 Individual Toilet Subsidy',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'Direct financial assistance for constructing hygienic individual household latrines in rural and urban areas.',
    eligibility: [
      'BPL households with no existing functional sanitary toilet',
      'Identified APL families (SC/ST, small farmers, disabled heads)',
      'Resident of designated gram panchayat / municipal ward',
    ],
    accent: 'saffron',
    icon: 'cleaning_services',
    learnMoreUrl: 'https://swachhbharatmission.ddws.gov.in/',
  },
  {
    id: 'gruha-lakshmi-ka',
    title: 'Gruha Lakshmi Scheme (Karnataka)',
    category: 'Women & Child',
    ministry: 'Department of Women & Child Development, Karnataka',
    state: 'Karnataka',
    benefit: '₹2,000 / month direct transfer',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'Guaranteed monthly financial assistance transferred directly to woman heads of households across Karnataka.',
    eligibility: [
      'Woman designated as head of family in BPL / Antyodaya / APL ration cards',
      'Permanent resident of Karnataka with Aadhaar-seeded bank account',
      'Woman or husband must not be an income tax payer or GST filer',
    ],
    accent: 'saffron',
    icon: 'family_restroom',
    learnMoreUrl: 'https://sevasindhu.karnataka.gov.in/',
  },
  {
    id: 'anna-bhagya-ka',
    title: 'Anna Bhagya Scheme (Karnataka)',
    category: 'Food & Social Security',
    ministry: 'Food, Civil Supplies & Consumer Affairs Dept, Karnataka',
    state: 'Karnataka',
    benefit: '10 kg Free Foodgrains / ₹170 cash',
    benefitColor: 'text-growth-green',
    benefitDescription: 'Guaranteed monthly ration quota of 10 kg foodgrains or direct cash subsidy of ₹170/month per member.',
    eligibility: [
      'Antyodaya Anna Yojana (AAY) and Priority Household (PHH) cardholders',
      'Permanent resident of Karnataka',
      'Aadhaar seeded with active ration card and bank account',
    ],
    accent: 'green',
    icon: 'rice_bowl',
    learnMoreUrl: 'https://ahara.kar.nic.in/',
  },
  {
    id: 'yuva-nidhi-ka',
    title: 'Yuva Nidhi Scheme (Karnataka)',
    category: 'Employment',
    ministry: 'Department of Skill Development & Livelihood, Karnataka',
    state: 'Karnataka',
    benefit: '₹3,000/mo (Graduates) | ₹1,500/mo (Diploma)',
    benefitColor: 'text-navy-ink',
    benefitDescription: 'Monthly financial assistance for up to 2 years for newly passed unemployed graduates and diploma holders.',
    eligibility: [
      'Degree or Diploma holders graduated in Karnataka remaining unemployed after 6 months',
      'Domicile of Karnataka for a minimum of 6 years',
      'Not enrolled in higher education or receiving other state allowances',
    ],
    accent: 'navy',
    icon: 'school',
    learnMoreUrl: 'https://sevasindhuservices.karnataka.gov.in/',
  },
  {
    id: 'shakti-scheme-ka',
    title: 'Shakti Scheme (Karnataka)',
    category: 'Women & Child',
    ministry: 'Transport Department, Government of Karnataka',
    state: 'Karnataka',
    benefit: '100% Free Public Bus Travel',
    benefitColor: 'text-growth-green',
    benefitDescription: 'Free travel for women and transgender persons across all non-premium state transport buses in Karnataka.',
    eligibility: [
      'Women and transgender persons domiciled in Karnataka',
      'Valid government-issued photo identity proof (Aadhaar / Voter ID)',
      'Valid in KSRTC, BMTC, NWKRTC, and KKRTC ordinary and express buses',
    ],
    accent: 'green',
    icon: 'directions_bus',
    learnMoreUrl: 'https://transport.karnataka.gov.in/',
  },
  {
    id: 'beti-bachao',
    title: 'Beti Bachao Beti Padhao (BBBP)',
    category: 'Education',
    ministry: 'Ministry of Women and Child Development',
    state: 'All India',
    benefit: 'Institutional grants & scholarships',
    benefitColor: 'text-saffron-action',
    benefitDescription: 'National campaign ensuring the survival, protection, and secondary/higher education of girl children.',
    eligibility: [
      'Indian families with girl children in school age groups',
      'Applicable across all states and union territories',
      'Integrated with district education welfare scholarship programs',
    ],
    accent: 'saffron',
    icon: 'face_3',
    learnMoreUrl: 'https://wcd.nic.in/schemes/beti-bachao-beti-padhao-scheme',
  },
];

const CATEGORIES = [
  'Agriculture',
  'Housing',
  'Health',
  'Women & Child',
  'Employment',
  'Education',
  'MSME & Business',
  'Senior Citizens',
  'Financial Inclusion',
  'Sanitation & Energy',
  'Food & Social Security',
];

const STATES = ['All India', 'Karnataka', 'Maharashtra', 'Delhi'];

/**
 * Accessible Eligibility Popover / Tooltip Component
 * Displays compact trigger button that reveals floating eligibility criteria card on hover, tap, or focus.
 */
const EligibilityTooltip = ({ eligibility = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block mt-auto pt-2">
      {/* Compact Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-alt hover:bg-surface-container border border-border-subtle text-navy-ink text-xs font-semibold transition-colors focus:ring-1 focus:ring-navy-ink outline-none cursor-pointer"
      >
        <span className="material-symbols-outlined text-[15px] text-saffron-action">
          info
        </span>
        <span>Key Eligibility ({eligibility.length})</span>
        <span className="material-symbols-outlined text-[13px] text-on-surface-variant">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {/* Floating Tooltip / Popover Card */}
      {isOpen && (
        <div
          ref={popoverRef}
          role="tooltip"
          className="absolute bottom-full left-0 mb-2 w-64 md:w-72 bg-surface-white border border-navy-ink/20 rounded-lg p-3.5 shadow-xl z-50 animate-fadeIn pointer-events-auto"
          style={{ filter: 'drop-shadow(0 10px 15px rgba(12,68,124,0.12))' }}
        >
          <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-border-subtle">
            <span className="text-[11px] font-bold text-navy-ink uppercase tracking-wide flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-saffron-action">
                verified_user
              </span>
              Key Eligibility Criteria
            </span>
            <span className="text-[10px] text-on-surface-variant font-medium">
              {eligibility.length} points
            </span>
          </div>

          <ul className="text-xs text-on-surface-variant space-y-1.5 pl-3 list-disc marker:text-saffron-action leading-snug">
            {eligibility.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          {/* Small Arrow / Caret indicator */}
          <div className="absolute top-full left-6 -mt-1 border-solid border-t-surface-white border-t-8 border-x-transparent border-x-8 border-b-0" />
        </div>
      )}
    </div>
  );
};

/**
 * Schemes Discovery Page with Compact Cards & Hover Tooltip
 */
export const Schemes = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [savedSchemes, setSavedSchemes] = useState({});
  const [displayCount, setDisplayCount] = useState(6);
  const [bookmarkPrompt, setBookmarkPrompt] = useState(false);

  const toggleBookmark = (id) => {
    if (!isAuthenticated) {
      setBookmarkPrompt(true);
      setTimeout(() => setBookmarkPrompt(false), 4000);
      return;
    }
    setSavedSchemes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const clearFilter = () => {
    setSelectedState('');
    setSelectedCategory('');
    setSearchQuery('');
  };

  // Filter schemes based on Search, State, and Category
  const filteredSchemes = MOCK_SCHEMES.filter((scheme) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        scheme.title.toLowerCase().includes(q) ||
        scheme.ministry.toLowerCase().includes(q) ||
        scheme.category.toLowerCase().includes(q) ||
        scheme.benefitDescription.toLowerCase().includes(q) ||
        scheme.benefit.toLowerCase().includes(q);
      if (!matchSearch) return false;
    }

    if (selectedState) {
      if (selectedState === 'All India') {
        if (scheme.state !== 'All India') return false;
      } else {
        if (scheme.state !== selectedState && scheme.state !== 'All India') return false;
      }
    }

    if (selectedCategory) {
      if (scheme.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
    }

    return true;
  });

  const visibleSchemes = filteredSchemes.slice(0, displayCount);
  const hasMore = filteredSchemes.length > displayCount;

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Header */}
      <Header showLanguageSelector={true} showSimpleMode={true} />

      {/* Main Content */}
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 flex flex-col gap-8 pb-24 md:pb-16">
        {/* Subtle Informational Login Prompt */}
        {!isAuthenticated ? (
          <div className="bg-surface-container-low border border-border-subtle rounded-lg p-3 flex justify-between items-center text-sm w-full shadow-2xs">
            <div className="flex items-center gap-2 text-navy-ink">
              <span
                className="material-symbols-outlined text-saffron-action text-lg"
                data-icon="info"
              >
                info
              </span>
              <span className="text-label-lg font-label-lg font-medium text-xs md:text-sm">
                {t('schemes.login_prompt')}
              </span>
            </div>
            <Link
              to="/login"
              className="text-saffron-action font-bold text-label-lg hover:underline whitespace-nowrap ml-2 text-xs md:text-sm no-underline"
            >
              {t('header.login')}
            </Link>
          </div>
        ) : (
          <div className="bg-growth-green/10 border border-growth-green/20 rounded-lg p-3 flex justify-between items-center text-sm w-full shadow-2xs">
            <div className="flex items-center gap-2 text-growth-green">
              <span className="material-symbols-outlined text-lg">verified</span>
              <span className="font-medium text-xs md:text-sm text-navy-ink">
                {t('schemes.logged_in_synced')}
              </span>
            </div>
            <span className="text-xs text-growth-green font-bold px-2 py-0.5 bg-growth-green/15 rounded-full">
              {Object.values(savedSchemes).filter(Boolean).length} {t('schemes.saved_scheme')}
            </span>
          </div>
        )}

        {/* Bookmark Sign-in Warning Toast */}
        {bookmarkPrompt && (
          <div className="bg-saffron-action/15 border border-saffron-action/40 p-3 rounded-lg flex items-center justify-between text-xs animate-fadeIn">
            <div className="flex items-center gap-2 text-navy-ink">
              <span className="material-symbols-outlined text-saffron-action text-sm">bookmark</span>
              <span>{t('schemes.login_prompt')}</span>
            </div>
            <Link
              to="/login"
              className="px-3 py-1 bg-saffron-action text-white rounded text-xs font-bold no-underline"
            >
              {t('header.login')}
            </Link>
          </div>
        )}

        {/* Page Title & Search Bar Section */}
        <section className="flex flex-col gap-6">
          <div>
            <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold mb-2 tracking-tight">
              {t('schemes.title')}
            </h1>
            <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl">
              {t('schemes.subtitle')}
            </p>
          </div>

          {/* Search & Filters Container */}
          <div className="bg-surface-white border border-border-subtle rounded-lg p-4 flex flex-col md:flex-row gap-4 shadow-sm relative z-10">
            {/* Search Input */}
            <div className="flex-grow relative">
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                data-icon="search"
              >
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('schemes.search_placeholder')}
                className="w-full pl-10 pr-4 py-3 bg-surface border border-border-subtle rounded-md text-body-md font-body-md placeholder:text-on-surface-variant/70 focus:border-navy-ink focus:ring-1 focus:ring-navy-ink outline-none transition-colors"
              />
            </div>

            {/* Filters Row */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* State Select */}
              <div className="relative min-w-[160px]">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full appearance-none pl-4 pr-10 py-3 bg-surface border border-border-subtle rounded-md text-body-md font-body-md focus:border-navy-ink focus:ring-1 focus:ring-navy-ink outline-none cursor-pointer"
                >
                  <option value="">{t('schemes.state_all')}</option>
                  {STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <span
                  className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                  data-icon="expand_more"
                >
                  expand_more
                </span>
              </div>

              {/* Category Select */}
              <div className="relative min-w-[190px]">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none pl-4 pr-10 py-3 bg-surface border border-border-subtle rounded-md text-body-md font-body-md focus:border-navy-ink focus:ring-1 focus:ring-navy-ink outline-none cursor-pointer"
                >
                  <option value="">{t('schemes.category_all')}</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <span
                  className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                  data-icon="expand_more"
                >
                  expand_more
                </span>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(selectedState || selectedCategory || searchQuery) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-label-md font-label-md text-on-surface-variant mr-1">
                {t('schemes.active_filters')}:
              </span>
              {selectedState && (
                <span className="inline-flex items-center gap-1.5 bg-surface-container border border-border-subtle px-3 py-1 rounded-full text-label-md font-label-md text-navy-ink font-medium">
                  <span>State: {selectedState}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedState('')}
                    className="hover:text-error transition-colors flex items-center"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </span>
              )}
              {selectedCategory && (
                <span className="inline-flex items-center gap-1.5 bg-surface-container border border-border-subtle px-3 py-1 rounded-full text-label-md font-label-md text-navy-ink font-medium">
                  <span>Category: {selectedCategory}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('')}
                    className="hover:text-error transition-colors flex items-center"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 bg-surface-container border border-border-subtle px-3 py-1 rounded-full text-label-md font-label-md text-navy-ink font-medium">
                  <span>Query: "{searchQuery}"</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="hover:text-error transition-colors flex items-center"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={clearFilter}
                className="text-xs text-saffron-action hover:underline font-bold ml-2"
              >
                {t('schemes.clear_all')}
              </button>
              <span className="text-xs text-on-surface-variant ml-auto">
                {t('schemes.showing_count', { visible: visibleSchemes.length, total: filteredSchemes.length })}
              </span>
            </div>
          )}
        </section>

        {/* Schemes Grid - Noticeably Shorter & Denser */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleSchemes.map((scheme) => {
            const isBookmarked = savedSchemes[scheme.id];

            return (
              <Card
                key={scheme.id}
                accent={scheme.accent}
                padding="none"
                hover={true}
                className="flex flex-col h-full justify-between group transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                {/* Card Content Top */}
                <div className="p-5 flex-grow flex flex-col">
                  {/* Category Pill, State Badge & Circular Icon Stamp */}
                  <div className="flex justify-between items-start mb-2.5">
                    <CardIconStamp color={scheme.accent} size="md">
                      <span
                        className="material-symbols-outlined"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {scheme.icon}
                      </span>
                    </CardIconStamp>
                    <div className="flex items-center gap-1.5">
                      <span className="bg-surface-alt text-on-surface-variant text-[10px] font-bold px-2 py-0.5 rounded border border-border-subtle">
                        {scheme.state}
                      </span>
                      <span className="bg-surface-container text-navy-ink text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-border-subtle/60">
                        {scheme.category}
                      </span>
                    </div>
                  </div>

                  {/* Title & Ministry */}
                  <h3 className="text-headline-sm font-headline-sm text-navy-ink font-bold mb-1 line-clamp-2 min-h-[44px]">
                    {scheme.title}
                  </h3>
                  <p className="text-label-md font-label-md text-on-surface-variant mb-3 text-xs line-clamp-1">
                    {scheme.ministry}
                  </p>

                  {/* Benefit Banner Box */}
                  <div className="bg-surface-alt p-3 rounded-lg border border-border-subtle mb-2">
                    <p className="text-label-lg font-label-lg font-semibold text-navy-ink">
                      {t('schemes.benefit')}:{' '}
                      <span className={`font-bold ${scheme.benefitColor}`}>
                        {scheme.benefit}
                      </span>
                    </p>
                    <p className="text-body-md font-body-md text-on-surface-variant text-xs mt-0.5 leading-relaxed line-clamp-2">
                      {scheme.benefitDescription}
                    </p>
                  </div>

                  {/* ISSUE 2: Compact Hover/Tap Tooltip Trigger replacing inline list */}
                  <EligibilityTooltip eligibility={scheme.eligibility} />
                </div>

                {/* Card Footer Actions */}
                <div className="border-t border-border-subtle p-3.5 flex gap-2.5 bg-surface-white">
                  <a
                    href={scheme.learnMoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-surface text-navy-ink border border-navy-ink px-3 py-2 rounded-md font-bold text-label-lg hover:bg-surface-container transition-colors text-center text-xs flex items-center justify-center gap-1.5 no-underline shadow-2xs"
                  >
                    <span>{t('schemes.learn_more')}</span>
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(scheme.id)}
                    title={isBookmarked ? t('schemes.saved_scheme') : t('schemes.save_scheme')}
                    className={`w-9 h-9 flex items-center justify-center border rounded-md transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'border-saffron-action bg-primary-fixed-dim/15 text-saffron-action'
                        : 'border-border-subtle text-on-surface-variant hover:bg-surface-container hover:text-navy-ink'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[19px]"
                      style={{
                        fontVariationSettings: isBookmarked ? "'FILL' 1" : "'FILL' 0",
                      }}
                      data-icon="bookmark"
                    >
                      bookmark
                    </span>
                  </button>
                </div>
              </Card>
            );
          })}
        </section>

        {/* Empty State */}
        {filteredSchemes.length === 0 && (
          <div className="bg-surface-white border border-border-subtle rounded-xl p-12 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
              search_off
            </span>
            <h3 className="text-lg font-bold text-navy-ink">{t('schemes.no_matching')}</h3>
            <button
              type="button"
              onClick={clearFilter}
              className="mt-2 bg-navy-ink text-white text-xs font-bold px-4 py-2 rounded-md hover:bg-[#083058] transition-colors"
            >
              {t('schemes.reset_filters')}
            </button>
          </div>
        )}

        {/* View More Schemes Footer Action */}
        {hasMore && (
          <div className="flex justify-center mt-2">
            <button
              type="button"
              onClick={() => setDisplayCount((prev) => prev + 6)}
              className="text-navy-ink font-bold text-label-lg flex items-center gap-2 bg-surface-white hover:bg-surface-container px-6 py-3 rounded-lg transition-colors border border-border-subtle shadow-xs cursor-pointer"
            >
              <span>{t('schemes.view_more', { remaining: filteredSchemes.length - visibleSchemes.length })}</span>
              <span className="material-symbols-outlined text-[18px]" data-icon="arrow_downward">
                arrow_downward
              </span>
            </button>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Schemes;
