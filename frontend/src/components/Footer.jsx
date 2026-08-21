import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Footer = () => {
  const { t } = useTranslation();
  const currentDate = '16 August 2026';

  return (
    <footer className="w-full bg-[#061e38] text-slate-200 text-xs mt-auto font-sans">
      {/* Subtle Indian Tricolor Decorative Top Band */}
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-[#ff9933]" />
        <div className="flex-1 bg-[#ffffff]" />
        <div className="flex-1 bg-[#138808]" />
      </div>

      {/* Main Multi-Column Links Section */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Column 1: About Nirvaran Setu */}
          <div>
            <h3 className="text-white font-serif font-bold text-sm tracking-wide uppercase border-b border-slate-700 pb-2 mb-3.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-saffron-action text-base">info</span>
              {t('footer.about_title')}
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed mb-3">
              {t('footer.about_desc')}
            </p>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/about" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('footer.about_portal')}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('footer.objectives')}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('footer.faqs')}
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('footer.grievance_flow')}
                </Link>
              </li>
              <li>
                <Link to="/sitemap" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('header.sitemap')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white hover:underline flex items-center gap-1 transition-colors font-medium text-amber-300">
                  <span className="text-[10px] text-saffron-action">▸</span> {t('footer.nodal_login')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Related Government Portals */}
          <div>
            <h3 className="text-white font-serif font-bold text-sm tracking-wide uppercase border-b border-slate-700 pb-2 mb-3.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-saffron-action text-base">account_balance</span>
              {t('footer.related_portals')}
            </h3>
            <ul className="space-y-2 text-slate-300">
              <li>
                <a href="https://cpgrams.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> CPGRAMS (Public Grievances)
                </a>
              </li>
              <li>
                <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> myScheme (National Schemes)
                </a>
              </li>
              <li>
                <a href="https://web.umang.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> UMANG Mobile Governance
                </a>
              </li>
              <li>
                <a href="https://www.digilocker.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> DigiLocker Document Wallet
                </a>
              </li>
              <li>
                <a href="https://www.india.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> National Portal of India (india.gov.in)
                </a>
              </li>
              <li>
                <a href="https://data.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Open Government Data (data.gov.in)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Policies & Guidelines */}
          <div>
            <h3 className="text-white font-serif font-bold text-sm tracking-wide uppercase border-b border-slate-700 pb-2 mb-3.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-saffron-action text-base">policy</span>
              Policies & Guidelines
            </h3>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Terms of Use & Citizen Charter
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Privacy Policy (DPDP Act 2023)
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Accessibility Statement (GIGW 3.0)
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Copyright & Licensing Policy
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Hyperlinking & Disclaimer Policy
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white hover:underline flex items-center gap-1 transition-colors">
                  <span className="text-[10px] text-saffron-action">▸</span> Security & Data Retention Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Helpdesk */}
          <div>
            <h3 className="text-white font-serif font-bold text-sm tracking-wide uppercase border-b border-slate-700 pb-2 mb-3.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-saffron-action text-base">contact_support</span>
              Contact & Helpdesk
            </h3>
            <div className="space-y-2.5 text-slate-300">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-saffron-action text-sm mt-0.5 shrink-0">call</span>
                <div>
                  <span className="text-[11px] text-slate-400 block uppercase font-semibold">Toll-Free Helpline:</span>
                  <span className="text-white font-bold text-xs tracking-wider">1800-11-4000 / 1915</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-saffron-action text-sm mt-0.5 shrink-0">mail</span>
                <div>
                  <span className="text-[11px] text-slate-400 block uppercase font-semibold">Grievance Support Email:</span>
                  <span className="text-white font-mono text-[11px]">support-nirvaran@nic.in</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-saffron-action text-sm mt-0.5 shrink-0">location_on</span>
                <div>
                  <span className="text-[11px] text-slate-400 block uppercase font-semibold">Nodal Headquarters:</span>
                  <span className="text-[11px] text-slate-300 leading-tight block">
                    Department of Administrative Reforms & Public Grievances (DARPG), 5th Floor, Sardar Patel Bhawan, Sansad Marg, New Delhi - 110001
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 pt-1">
                <span className="material-symbols-outlined text-saffron-action text-sm mt-0.5 shrink-0">schedule</span>
                <div className="text-[11px] text-slate-400">
                  Timings: 09:00 AM – 05:30 PM (Mon-Fri)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compliance & Accessibility Standards Strip */}
        <div className="pt-5 border-t border-slate-700/80 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="px-2 py-0.5 border border-slate-600 bg-slate-800/80 rounded-none text-white font-mono font-semibold text-[10px]">
              GIGW 3.0 Compliant
            </span>
            <span className="px-2 py-0.5 border border-slate-600 bg-slate-800/80 rounded-none text-white font-mono font-semibold text-[10px]">
              WCAG 2.1 AA
            </span>
            <span className="px-2 py-0.5 border border-slate-600 bg-slate-800/80 rounded-none text-white font-mono font-semibold text-[10px]">
              STQC Certified
            </span>
            <span className="px-2 py-0.5 border border-slate-600 bg-slate-800/80 rounded-none text-white font-mono font-semibold text-[10px]">
              Digital India Initiative
            </span>
          </div>

          <div className="text-center md:text-right text-[11px] text-slate-400 italic">
            Best viewed in Chrome 90+, Firefox 88+, Safari 14+ | Screen resolution 1024×768 or above
          </div>
        </div>
      </div>

      {/* Official Bottom Legal & Ownership Strip */}
      <div className="bg-[#031324] border-t border-slate-800 py-4 px-4 sm:px-6 text-center text-[11px] text-slate-400">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="m-0 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('footer.copyright') }}>
          </p>
          <p className="m-0 text-slate-400 font-mono text-[10px] whitespace-nowrap">
            {t('footer.managed_by')} | {t('header.last_updated')} {currentDate}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
