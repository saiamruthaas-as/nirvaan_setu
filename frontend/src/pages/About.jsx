import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';

export const About = () => {
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(1);
  const [openFaq, setOpenFaq] = useState(null);
  const [compareTab, setCompareTab] = useState('nirvaran');
  const [slaState, setSlaState] = useState('on_time'); // 'on_time' or 'overdue'

  const stages = [
    {
      id: 1,
      icon: 'connect_without_contact',
      badge: 'Step 1',
      title: t('about.step_connect_title'),
      sub: t('about.step_connect_sub'),
      desc: t('about.step_connect_desc'),
      citizenSees: t('about.step_connect_citizen_sees'),
      color: 'border-l-growth-green',
      accentBg: 'bg-growth-green',
      faqs: [
        { q: t('about.faq_q_connect_1'), a: t('about.faq_a_connect_1') },
        { q: t('about.faq_q_connect_2'), a: t('about.faq_a_connect_2') },
      ],
    },
    {
      id: 2,
      icon: 'assignment_turned_in',
      badge: 'Step 2',
      title: t('about.step_submit_title'),
      sub: t('about.step_submit_sub'),
      desc: t('about.step_submit_desc'),
      citizenSees: t('about.step_submit_citizen_sees'),
      color: 'border-l-saffron-action',
      accentBg: 'bg-saffron-action',
      faqs: [
        { q: t('about.faq_q_submit_1'), a: t('about.faq_a_submit_1') },
        { q: t('about.faq_q_submit_2'), a: t('about.faq_a_submit_2') },
      ],
    },
    {
      id: 3,
      icon: 'smart_toy',
      badge: 'Step 3',
      title: t('about.step_ai_title'),
      sub: t('about.step_ai_sub'),
      desc: t('about.step_ai_desc'),
      citizenSees: t('about.step_ai_citizen_sees'),
      color: 'border-l-[#5c3df5]',
      accentBg: 'bg-[#5c3df5]',
      isAi: true,
      faqs: [
        { q: t('about.faq_q_ai_1'), a: t('about.faq_a_ai_1') },
        { q: t('about.faq_q_ai_2'), a: t('about.faq_a_ai_2') },
      ],
    },
    {
      id: 4,
      icon: 'account_balance',
      badge: 'Step 4',
      title: t('about.step_dept_title'),
      sub: t('about.step_dept_sub'),
      desc: t('about.step_dept_desc'),
      citizenSees: t('about.step_dept_citizen_sees'),
      color: 'border-l-navy-ink',
      accentBg: 'bg-navy-ink',
      faqs: [
        { q: t('about.faq_q_dept_1'), a: t('about.faq_a_dept_1') },
        { q: t('about.faq_q_dept_2'), a: t('about.faq_a_dept_2') },
      ],
    },
    {
      id: 5,
      icon: 'track_changes',
      badge: 'Step 5',
      title: t('about.step_track_title'),
      sub: t('about.step_track_sub'),
      desc: t('about.step_track_desc'),
      citizenSees: t('about.step_track_citizen_sees'),
      color: 'border-l-[#0a4d68]',
      accentBg: 'bg-[#0a4d68]',
      faqs: [
        { q: t('about.faq_q_track_1'), a: t('about.faq_a_track_1') },
        { q: t('about.faq_q_track_2'), a: t('about.faq_a_track_2') },
      ],
    },
    {
      id: 6,
      icon: 'timer',
      badge: 'Step 6',
      title: t('about.step_sla_title'),
      sub: t('about.step_sla_sub'),
      desc: t('about.step_sla_desc'),
      citizenSees: t('about.step_sla_citizen_sees'),
      color: 'border-l-error',
      accentBg: 'bg-error',
      isSla: true,
      faqs: [
        { q: t('about.faq_q_sla_1'), a: t('about.faq_a_sla_1') },
        { q: t('about.faq_q_sla_2'), a: t('about.faq_a_sla_2') },
      ],
    },
    {
      id: 7,
      icon: 'verified',
      badge: 'Step 7',
      title: t('about.step_resolve_title'),
      sub: t('about.step_resolve_sub'),
      desc: t('about.step_resolve_desc'),
      citizenSees: t('about.step_resolve_citizen_sees'),
      color: 'border-l-growth-green',
      accentBg: 'bg-growth-green',
      faqs: [
        { q: t('about.faq_q_resolve_1'), a: t('about.faq_a_resolve_1') },
        { q: t('about.faq_q_resolve_2'), a: t('about.faq_a_resolve_2') },
      ],
    },
  ];

  const currentStage = stages.find((s) => s.id === activeStep) || stages[0];

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Global Header */}
      <Header
        showUtilityBar={true}
        showLanguageSelector={true}
        showSimpleMode={true}
      />

      <main id="main-content" className="flex-1 w-full max-w-[1350px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 text-xs text-slate-500 flex items-center gap-1.5"
        >
          <Link
            to="/"
            className="hover:underline text-navy-ink font-semibold flex items-center gap-1 no-underline"
          >
            <span className="material-symbols-outlined text-[14px]">home</span>
            <span>{t('about.breadcrumb_home')}</span>
          </Link>
          <span className="material-symbols-outlined text-[12px] text-slate-400">chevron_right</span>
          <span className="text-slate-800 font-bold">{t('about.breadcrumb_current')}</span>
        </nav>

        {/* Page Banner / Introduction Section */}
        <section
          className="w-full bg-surface-white border border-slate-300 border-t-4 border-t-navy-ink p-6 md:p-8 shadow-2xs mb-10 animate-fadeIn"
          aria-label="About Nirvaran Setu Header"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-navy-ink/5 border border-navy-ink/20 text-navy-ink text-[10px] font-bold tracking-wider uppercase mb-3">
            <span className="material-symbols-outlined text-[14px] text-saffron-action">assured_workload</span>
            <span>{t('about.intro_badge')}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-navy-ink font-bold mb-3 tracking-tight">
            {t('about.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 font-medium max-w-4xl leading-relaxed mb-4">
            {t('about.subtitle')}
          </p>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <div className="bg-slate-50 p-4 border border-slate-200 rounded-xs">
              <p className="m-0">{t('about.intro_p1')}</p>
            </div>
            <div className="bg-slate-50 p-4 border border-slate-200 rounded-xs">
              <p className="m-0">{t('about.intro_p2')}</p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* MAIN FEATURE: INTERACTIVE CITIZEN JOURNEY FLOW */}
        {/* ========================================================================= */}
        <section
          className="w-full bg-surface-white border border-slate-300 p-6 md:p-8 shadow-2xs mb-10"
          aria-label="How Nirvaran Setu Works"
        >
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-saffron-action/10 border border-saffron-action/30 text-saffron-action text-[10px] font-bold uppercase tracking-wider mb-2">
              <span className="material-symbols-outlined text-[13px]">alt_route</span>
              <span>Interactive Explainer</span>
            </div>
            <h2 className="font-serif text-2xl md:text-3xl text-navy-ink font-bold mb-2">
              {t('about.journey_title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('about.journey_subtitle')}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 italic">
              {t('about.journey_hint')}
            </p>
          </div>

          {/* Horizontal Stage Stepper / Node Navigator */}
          <div className="w-full overflow-x-auto pb-4 mb-6">
            <div className="flex items-center justify-between min-w-[760px] relative px-4">
              {/* Connector background bar */}
              <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1 bg-slate-200 z-0" />

              {stages.map((stage) => {
                const isActive = stage.id === activeStep;
                const isPassed = stage.id < activeStep;

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => {
                      setActiveStep(stage.id);
                      setOpenFaq(null);
                    }}
                    className={`relative z-10 flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink p-1 transition-transform ${
                      isActive ? 'scale-105' : 'hover:scale-102'
                    }`}
                    aria-label={`${stage.badge}: ${stage.title}`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all shadow-2xs ${
                        isActive
                          ? 'bg-navy-ink text-white border-saffron-action ring-4 ring-saffron-action/20'
                          : isPassed
                          ? 'bg-growth-green text-white border-growth-green'
                          : 'bg-white text-slate-600 border-slate-300 group-hover:border-navy-ink'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {stage.icon}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold text-center whitespace-nowrap px-2 py-0.5 rounded-2xs transition-colors ${
                        isActive
                          ? 'bg-navy-ink text-white'
                          : 'text-slate-700 group-hover:text-navy-ink bg-white/80'
                      }`}
                    >
                      {stage.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Active Stage Showcase Card */}
          <div className={`bg-slate-50 border border-slate-300 border-l-4 ${currentStage.color} p-6 md:p-8 rounded-xs shadow-xs transition-all duration-300`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xs ${currentStage.accentBg} text-white flex items-center justify-center shrink-0 shadow-2xs`}>
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {currentStage.icon}
                  </span>
                </div>
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                    {currentStage.badge} of 7
                  </div>
                  <h3 className="font-serif text-lg md:text-xl font-bold text-navy-ink">
                    {currentStage.title} — {currentStage.sub}
                  </h3>
                </div>
              </div>

              {/* Step Navigation Controls */}
              <div className="flex items-center gap-2 self-end md:self-auto">
                <button
                  type="button"
                  disabled={activeStep === 1}
                  onClick={() => {
                    setActiveStep((prev) => Math.max(1, prev - 1));
                    setOpenFaq(null);
                  }}
                  className="px-3 py-1 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={activeStep === stages.length}
                  onClick={() => {
                    setActiveStep((prev) => Math.min(stages.length, prev + 1));
                    setOpenFaq(null);
                  }}
                  className="px-3 py-1 bg-navy-ink text-white border border-navy-ink hover:bg-navy-ink/90 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Stage</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Stage Description & Citizen Experience */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    How This Stage Works:
                  </h4>
                  <p className="text-sm text-slate-800 leading-relaxed bg-white p-3.5 border border-slate-200 rounded-xs">
                    {currentStage.desc}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    What The Citizen Sees:
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white p-3.5 border border-slate-200 rounded-xs">
                    {currentStage.citizenSees}
                  </p>
                </div>
              </div>

              {/* Special Dynamic Callouts for AI & SLA */}
              <div className="space-y-3">
                {currentStage.isAi && (
                  <div className="bg-amber-50/80 border border-amber-300 p-4 rounded-xs">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider mb-1.5">
                      <span className="material-symbols-outlined text-amber-700 text-[18px]">verified_user</span>
                      <span>{t('about.step_ai_safeguard_title')}</span>
                    </div>
                    <p className="text-xs text-amber-950 leading-relaxed m-0 font-medium">
                      {t('about.step_ai_safeguard')}
                    </p>
                  </div>
                )}

                {currentStage.isSla && (
                  <div className="bg-white border border-slate-300 p-4 rounded-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-navy-ink uppercase tracking-wider">
                        Interactive SLA Demonstration:
                      </span>
                      <div className="inline-flex rounded-xs border border-slate-300 overflow-hidden text-[11px]">
                        <button
                          type="button"
                          onClick={() => setSlaState('on_time')}
                          className={`px-2.5 py-0.5 font-bold cursor-pointer ${
                            slaState === 'on_time'
                              ? 'bg-growth-green text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          Target Met (48h)
                        </button>
                        <button
                          type="button"
                          onClick={() => setSlaState('overdue')}
                          className={`px-2.5 py-0.5 font-bold cursor-pointer ${
                            slaState === 'overdue'
                              ? 'bg-error text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          Overdue / Missed
                        </button>
                      </div>
                    </div>

                    {slaState === 'on_time' ? (
                      <div className="p-3 bg-growth-green/10 border border-growth-green/30 text-xs text-growth-green font-medium flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        <span>Department acted within 48h window → Ticket proceeds to normal resolution.</span>
                      </div>
                    ) : (
                      <div className="p-3 bg-error/10 border border-error/30 text-xs text-error font-medium flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">warning</span>
                        <span>SLA timer expired without action → System triggers automatic escalation to Zonal Supervisory Nodal Officer.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Stage Interactive FAQ Pills */}
                <div className="bg-white p-4 border border-slate-200 rounded-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-saffron-action text-[16px]">help_center</span>
                    <span>{t('about.faq_heading')}</span>
                  </h4>
                  <div className="space-y-2">
                    {currentStage.faqs.map((faq, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-slate-200 rounded-xs overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                            className="w-full text-left p-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-navy-ink flex items-center justify-between cursor-pointer"
                            aria-expanded={isOpen}
                          >
                            <span>{faq.q}</span>
                            <span className="material-symbols-outlined text-[16px] text-slate-500">
                              {isOpen ? 'expand_less' : 'expand_more'}
                            </span>
                          </button>
                          {isOpen && (
                            <div className="p-3 bg-white text-xs text-slate-700 leading-relaxed border-t border-slate-200">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* INTERACTIVE COMPARISON: TRADITIONAL VS NIRVARAN SETU */}
        {/* ========================================================================= */}
        <section
          className="w-full bg-surface-white border border-slate-300 p-6 md:p-8 shadow-2xs mb-10"
          aria-label="Traditional vs Nirvaran Setu Comparison"
        >
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="font-serif text-xl sm:text-2xl md:text-3xl text-navy-ink font-bold mb-2">
              {t('about.compare_title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('about.compare_subtitle')}
            </p>

            {/* Toggle Buttons */}
            <div className="inline-flex mt-4 p-1 bg-slate-100 border border-slate-300 rounded-xs gap-1">
              <button
                type="button"
                onClick={() => setCompareTab('traditional')}
                className={`px-4 py-1.5 text-xs font-bold rounded-xs transition-colors cursor-pointer ${
                  compareTab === 'traditional'
                    ? 'bg-slate-800 text-white shadow-2xs'
                    : 'text-slate-700 hover:text-navy-ink'
                }`}
              >
                {t('about.compare_tab_traditional')}
              </button>
              <button
                type="button"
                onClick={() => setCompareTab('nirvaran')}
                className={`px-4 py-1.5 text-xs font-bold rounded-xs transition-colors cursor-pointer ${
                  compareTab === 'nirvaran'
                    ? 'bg-saffron-action text-white shadow-2xs'
                    : 'text-slate-700 hover:text-navy-ink'
                }`}
              >
                {t('about.compare_tab_nirvaran')}
              </button>
            </div>
          </div>

          {/* Comparison Flow View */}
          <div className="max-w-3xl mx-auto">
            {compareTab === 'traditional' ? (
              <div className="bg-red-50/50 border border-red-200 p-6 rounded-xs space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2 text-red-800 font-bold text-xs uppercase tracking-wider mb-2">
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  <span>Bureaucratic Friction Points (Traditional Model):</span>
                </div>
                {[
                  t('about.trad_step1'),
                  t('about.trad_step2'),
                  t('about.trad_step3'),
                  t('about.trad_step4'),
                  t('about.trad_step5'),
                  t('about.trad_step6'),
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 bg-white border border-red-200 text-xs text-slate-700 rounded-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-red-100 text-red-800 font-bold flex items-center justify-center text-[11px] shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-emerald-50/50 border border-emerald-200 p-6 rounded-xs space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-2">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Connected Citizen Experience (Nirvaran Setu):</span>
                </div>
                {[
                  t('about.nirv_step1'),
                  t('about.nirv_step2'),
                  t('about.nirv_step3'),
                  t('about.nirv_step4'),
                  t('about.nirv_step5'),
                  t('about.nirv_step6'),
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 bg-white border border-emerald-200 text-xs text-slate-800 font-medium rounded-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-growth-green text-white font-bold flex items-center justify-center text-[11px] shrink-0">
                      ✓
                    </span>
                    <span className="leading-snug">{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* THE THREE PILLARS (THE OTHER SIDE OF NIRVARAN SETU) */}
        {/* ========================================================================= */}
        <section
          className="w-full bg-surface-white border border-slate-300 p-6 md:p-8 shadow-2xs mb-10"
          aria-label="The Three Pillars of Nirvaran Setu"
        >
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="font-serif text-2xl md:text-3xl text-navy-ink font-bold mb-2">
              {t('about.pillars_title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('about.pillars_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: Schemes */}
            <div className="bg-slate-50 border border-slate-300 border-t-4 border-t-growth-green p-5 rounded-xs flex flex-col justify-between hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 bg-growth-green text-white rounded-xs flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[22px]">menu_book</span>
                </div>
                <h3 className="font-serif text-base font-bold text-navy-ink mb-2">
                  {t('about.pillar_schemes_title')}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {t('about.pillar_schemes_sub')}
                </p>
              </div>
              <Link
                to="/schemes"
                className="w-full py-2 bg-white border border-growth-green text-growth-green hover:bg-growth-green hover:text-white font-bold text-xs text-center rounded-xs transition-colors no-underline block"
              >
                {t('about.pillar_schemes_btn')} →
              </Link>
            </div>

            {/* Pillar 2: Grievances */}
            <div className="bg-slate-50 border border-slate-300 border-t-4 border-t-saffron-action p-5 rounded-xs flex flex-col justify-between hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 bg-saffron-action text-white rounded-xs flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[22px]">assignment_late</span>
                </div>
                <h3 className="font-serif text-base font-bold text-navy-ink mb-2">
                  {t('about.pillar_grievance_title')}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {t('about.pillar_grievance_sub')}
                </p>
              </div>
              <Link
                to="/file-grievance"
                className="w-full py-2 bg-white border border-saffron-action text-saffron-action hover:bg-saffron-action hover:text-white font-bold text-xs text-center rounded-xs transition-colors no-underline block"
              >
                {t('about.pillar_grievance_btn')} →
              </Link>
            </div>

            {/* Pillar 3: AI Service Guide */}
            <div className="bg-slate-50 border border-slate-300 border-t-4 border-t-[#5c3df5] p-5 rounded-xs flex flex-col justify-between hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 bg-[#5c3df5] text-white rounded-xs flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[22px]">smart_toy</span>
                </div>
                <h3 className="font-serif text-base font-bold text-navy-ink mb-2">
                  {t('about.pillar_assistant_title')}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {t('about.pillar_assistant_sub')}
                </p>
              </div>
              <Link
                to="/assistant"
                className="w-full py-2 bg-white border border-[#5c3df5] text-[#5c3df5] hover:bg-[#5c3df5] hover:text-white font-bold text-xs text-center rounded-xs transition-colors no-underline block"
              >
                {t('about.pillar_assistant_btn')} →
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* WHAT THE CITIZEN GETS (4 VALUE CARDS) */}
        {/* ========================================================================= */}
        <section
          className="w-full bg-surface-white border border-slate-300 p-6 md:p-8 shadow-2xs mb-10"
          aria-label="What the Citizen Gets"
        >
          <h2 className="font-serif text-xl sm:text-2xl text-navy-ink font-bold mb-6 text-center">
            {t('about.benefits_title')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-slate-200 bg-slate-50 rounded-xs">
              <div className="w-8 h-8 rounded-full bg-growth-green/10 text-growth-green flex items-center justify-center mb-2 font-bold text-xs">
                1
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-ink mb-1">
                {t('about.benefit_discover_title')}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed m-0">
                {t('about.benefit_discover_desc')}
              </p>
            </div>

            <div className="p-4 border border-slate-200 bg-slate-50 rounded-xs">
              <div className="w-8 h-8 rounded-full bg-saffron-action/10 text-saffron-action flex items-center justify-center mb-2 font-bold text-xs">
                2
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-ink mb-1">
                {t('about.benefit_report_title')}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed m-0">
                {t('about.benefit_report_desc')}
              </p>
            </div>

            <div className="p-4 border border-slate-200 bg-slate-50 rounded-xs">
              <div className="w-8 h-8 rounded-full bg-navy-ink/10 text-navy-ink flex items-center justify-center mb-2 font-bold text-xs">
                3
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-ink mb-1">
                {t('about.benefit_track_title')}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed m-0">
                {t('about.benefit_track_desc')}
              </p>
            </div>

            <div className="p-4 border border-slate-200 bg-slate-50 rounded-xs">
              <div className="w-8 h-8 rounded-full bg-error/10 text-error flex items-center justify-center mb-2 font-bold text-xs">
                4
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-ink mb-1">
                {t('about.benefit_escalate_title')}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed m-0">
                {t('about.benefit_escalate_desc')}
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* ACTION CTA STRIP */}
        {/* ========================================================================= */}
        <section
          className="w-full bg-[#061e38] text-white p-6 md:p-8 rounded-xs shadow-xs text-center mb-8"
          aria-label="Direct Citizen Actions"
        >
          <h2 className="font-serif text-xl sm:text-2xl font-bold mb-2">
            {t('about.cta_title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mb-6 max-w-xl mx-auto">
            {t('about.cta_subtitle')}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/schemes"
              className="px-5 py-2.5 bg-growth-green text-white hover:bg-growth-green/90 font-bold text-xs rounded-xs no-underline transition-colors shadow-2xs"
            >
              Browse Schemes
            </Link>
            <Link
              to="/file-grievance"
              className="px-5 py-2.5 bg-saffron-action text-white hover:bg-saffron-action/90 font-bold text-xs rounded-xs no-underline transition-colors shadow-2xs"
            >
              File a Grievance
            </Link>
            <Link
              to="/track"
              className="px-5 py-2.5 bg-white text-navy-ink hover:bg-slate-100 font-bold text-xs rounded-xs no-underline transition-colors shadow-2xs"
            >
              Track Grievance
            </Link>
            <Link
              to="/assistant"
              className="px-5 py-2.5 bg-slate-800 text-white border border-slate-600 hover:bg-slate-700 font-bold text-xs rounded-xs no-underline transition-colors"
            >
              Ask AI Guide
            </Link>
          </div>
        </section>
      </main>

      {/* Official Footer */}
      <Footer />

      {/* Bottom Nav on mobile */}
      <BottomNav />
    </div>
  );
};

export default About;
