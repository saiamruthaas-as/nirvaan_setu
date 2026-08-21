import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import IssueHeatmap from '../components/IssueHeatmap';
import { useAuth } from '../context/AuthContext';

/**
 * Animated Counter Component
 * Counts up smoothly from 0 to target value on mount.
 */
const AnimatedCounter = ({ target, suffix = '', duration = 1500 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const stepTime = Math.abs(Math.floor(duration / 60));
    const increment = target / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target, duration]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

/**
 * Office Locator Modal
 * Displays map interface and nearest physical municipal/nodal offices.
 */
const OfficeLocatorModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  if (!isOpen) return null;

  const nearbyOffices = [
    {
      name: 'BBMP Ward 45 Municipal Office',
      address: '14th Cross, Malleshwaram, Bengaluru, 560003',
      distance: '0.8 km away',
      timings: '09:00 AM - 05:30 PM (Mon-Sat)',
      phone: '+91 80 2266 0000',
    },
    {
      name: 'Bescom Sub-Division Office',
      address: '8th Main, Sadashivanagar, Bengaluru, 560080',
      distance: '1.4 km away',
      timings: '10:00 AM - 05:00 PM',
      phone: '1912 (Toll Free)',
    },
    {
      name: 'BWSSB Water Supply Service Station',
      address: '18th Cross, Margosa Road, Malleshwaram',
      distance: '2.1 km away',
      timings: '09:30 AM - 04:30 PM',
      phone: '+91 80 2294 5100',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-navy-ink/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-surface-white rounded-xs max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-300 animate-fadeIn">
        {/* Header */}
        <div className="p-4 border-b border-slate-300 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-navy-ink text-2xl">location_on</span>
            <h3 className="font-serif font-bold text-navy-ink text-base md:text-lg">
              {t('home.find_nearest_office')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xs hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Search */}
        <div className="p-4 bg-surface-white border-b border-slate-200 flex gap-2">
          <div className="relative flex-grow">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by PIN code (e.g. 560003) or locality..."
              className="w-full pl-9 pr-3 py-2 text-xs md:text-sm bg-surface border border-slate-300 rounded-xs focus:border-navy-ink outline-none"
            />
          </div>
          <button
            type="button"
            className="px-3 py-2 bg-slate-100 border border-slate-300 text-navy-ink text-xs font-bold rounded-xs flex items-center gap-1 hover:bg-slate-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">my_location</span>
            <span className="hidden sm:inline">Use GPS</span>
          </button>
        </div>

        {/* Office List */}
        <div className="p-4 overflow-y-auto space-y-3 flex-grow max-h-64">
          <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Nodal Offices in your locality
          </h4>
          {nearbyOffices.map((office, idx) => (
            <div
              key={idx}
              className="border border-slate-200 p-3 rounded-xs bg-surface-white hover:border-navy-ink transition-colors flex justify-between items-start"
            >
              <div>
                <h5 className="text-xs font-bold text-navy-ink">{office.name}</h5>
                <p className="text-[11px] text-slate-600 mt-0.5">{office.address}</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  ⏱ {office.timings} • 📞 {office.phone}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-none bg-growth-green/10 text-growth-green text-[10px] font-bold whitespace-nowrap ml-2 border border-growth-green/30">
                {office.distance}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Popular service categories for hero section quick navigation
const POPULAR_CATEGORIES = [
  { label: 'Housing', icon: 'home', query: 'housing' },
  { label: 'Agriculture', icon: 'agriculture', query: 'agriculture' },
  { label: 'Education', icon: 'school', query: 'education' },
  { label: 'Health', icon: 'health_and_safety', query: 'health' },
  { label: 'Utilities', icon: 'electrical_services', query: 'utilities' },
  { label: 'Pensions', icon: 'savings', query: 'pension' },
];

// Demo grievance data for inline track widget (mock)
const DEMO_GRIEVANCES = {
  'NS-2026-10482': {
    id: 'NS-2026-10482',
    status: 'Under Review',
    statusKey: 2,
    department: 'BBMP — Civic Services',
    subject: 'Waterlogging near 5th Main, RT Nagar',
    submitted: '12 Aug 2026',
    lastUpdated: '16 Aug 2026',
    expectedAction: 'Within SLA (Est. 20 Aug 2026)',
  },
  'TICK-8F4A2C': {
    id: 'TICK-8F4A2C',
    status: 'In Progress',
    statusKey: 2,
    department: 'BBMP Roads and Footpaths Division',
    subject: 'Pothole cluster, 18th Cross Malleshwaram',
    submitted: '12 Oct 2024',
    lastUpdated: '16 Aug 2026',
    expectedAction: 'Overdue — Escalation recommended',
  },
};

/**
 * Inline Track Grievance Widget for homepage
 * Compact status lookup — navigates to /track for full timeline.
 */
const TrackWidget = ({ onNavigateTrack }) => {
  const navigate = useNavigate();
  const [trackId, setTrackId] = useState('');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const STEPS = ['Submitted', 'Assigned', 'Under Review', 'Resolved'];

  const handleTrack = (e) => {
    e.preventDefault();
    const key = trackId.trim().toUpperCase();
    if (key) {
      navigate(`/track?id=${encodeURIComponent(key)}`);
    }
  };

  return (
    <div>
      <form onSubmit={handleTrack} className="flex gap-2 mb-3" role="search" aria-label="Track grievance by ID">
        <div className="relative flex-grow">
          <label htmlFor="track-id-input" className="sr-only">Grievance Registration ID</label>
          <input
            id="track-id-input"
            type="text"
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            placeholder="Enter ID e.g. NS-2026-10482"
            className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:border-navy-ink focus:outline-none font-mono placeholder:font-sans placeholder:text-slate-400"
            aria-required="true"
          />
        </div>
        <button
          type="submit"
          className="px-3 py-2 bg-navy-ink hover:bg-[#072a4d] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
          aria-label="Track status"
        >
          Track
        </button>
      </form>

      {/* Hint */}
      {!result && !notFound && (
        <p className="text-[11px] text-slate-400 italic">Try: <span className="font-mono">NS-2026-10482</span> or <span className="font-mono">TICK-8F4A2C</span></p>
      )}

      {/* Not found */}
      {notFound && (
        <div className="flex items-center gap-2 text-[11px] text-error border border-error/30 bg-error/5 px-3 py-2">
          <span className="material-symbols-outlined text-[14px]">error_outline</span>
          <span>No record found. Check the ID and try again.</span>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="border border-slate-200 bg-slate-50">
          {/* Progress Steps */}
          <div className="px-3 pt-3 pb-2">
            <div className="flex items-center gap-0" role="list" aria-label="Grievance progress">
              {STEPS.map((step, i) => {
                const done = i < result.statusKey;
                const active = i === result.statusKey;
                return (
                  <div key={step} className="flex items-center flex-1" role="listitem">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border ${
                          done
                            ? 'bg-growth-green border-growth-green text-white'
                            : active
                            ? 'bg-saffron-action border-saffron-action text-white'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                        aria-label={done ? `${step} — completed` : active ? `${step} — current` : `${step} — pending`}
                      >
                        {done ? '✓' : i + 1}
                      </div>
                      <span className={`text-[9px] mt-0.5 font-semibold whitespace-nowrap ${
                        done ? 'text-growth-green' : active ? 'text-saffron-action' : 'text-slate-400'
                      }`}>{step}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`flex-1 h-0.5 mb-3 ${done ? 'bg-growth-green' : 'bg-slate-200'}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details grid */}
          <div className="px-3 pb-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-slate-200 pt-2">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Status</span>
              <span className="text-[11px] font-bold text-saffron-action">{result.status}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Department</span>
              <span className="text-[11px] font-semibold text-navy-ink leading-tight block">{result.department}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Submitted</span>
              <span className="text-[11px] text-slate-700">{result.submitted}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Expected Action</span>
              <span className="text-[11px] text-slate-700">{result.expectedAction}</span>
            </div>
          </div>

          {/* Full timeline link */}
          <div className="border-t border-slate-200 px-3 py-2">
            <button
              type="button"
              onClick={() => navigate(`/track?id=${result.id}`)}
              className="text-[11px] font-bold text-navy-ink hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
              aria-label="View full grievance timeline"
            >
              <span>View full timeline</span>
              <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Home Component with Authentic Indian Government Layout, GIGW conventions, and Serif Typography
 */
/**
 * Quick Lodge Modal directly on Landing Page
 */
const QuickLodgeModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Sector 4, Main Road');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  if (!isOpen) return null;

  const toggleMic = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size < 100) return;

        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append('file', audioBlob, 'quick_mic.webm');
          const res = await fetch('http://localhost:8000/api/audio/transcribe', {
            method: 'POST',
            body: formData,
          });
          if (res.ok) {
            const data = await res.json();
            if (data.transcript) {
              setDescription((prev) => (prev ? prev + ' ' + data.transcript : data.transcript));
            }
          }
        } catch (e) {
          console.log('Voice transcribe error:', e);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      alert('Microphone permission denied.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('http://localhost:8000/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Public Grievance',
          description: description.trim(),
          category: 'General Civic',
          location: location,
          citizen_name: 'Aarav Sharma',
          citizen_phone: '+91 9876543210',
          is_anonymous: false,
          priority: 'MEDIUM',
          voice_url: description ? 'VOICE_DICTATION_RECORDED' : null,
          voice_transcript: description,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSubmittedTicketId(data.ticket_id);
      }
    } catch (err) {
      console.log('Submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-ink/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-surface-white rounded-lg max-w-xl w-full p-6 shadow-2xl border border-slate-300 animate-fadeIn">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-saffron-action text-2xl">add_circle</span>
            <h3 className="font-serif font-bold text-navy-ink text-lg">Lodge Grievance Directly</h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-800 cursor-pointer">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {submittedTicketId ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-growth-green/15 text-growth-green flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">check_circle</span>
            </div>
            <h4 className="font-bold text-navy-ink text-base">Grievance Successfully Registered!</h4>
            <p className="text-xs text-slate-600">Your Tracking ID is <span className="font-mono font-bold text-navy-ink">{submittedTicketId}</span></p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  navigate(`/track?id=${submittedTicketId}`);
                }}
                className="px-4 py-2 bg-navy-ink text-white rounded text-xs font-bold cursor-pointer"
              >
                Track Status Now
              </button>
              <button
                onClick={() => {
                  setSubmittedTicketId(null);
                  setTitle('');
                  setDescription('');
                }}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded text-xs font-bold cursor-pointer"
              >
                File Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy-ink mb-1">Grievance Title / Subject</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Water leak or road pothole in Sector 4"
                className="w-full text-xs p-2.5 border border-slate-300 rounded focus:border-navy-ink outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-navy-ink">Description & Details</label>
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={isTranscribing}
                  className={`text-xs font-bold flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    isRecording ? 'bg-error text-white animate-pulse' : 'bg-primary-container/20 text-saffron-action hover:bg-primary-container/30'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">{isRecording ? 'mic_off' : 'mic'}</span>
                  <span>{isTranscribing ? 'Transcribing...' : isRecording ? 'Stop Mic' : 'Speak (Multilingual Voice)'}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the problem, or tap the Speak button to talk directly into your microphone..."
                className="w-full text-xs p-2.5 border border-slate-300 rounded focus:border-navy-ink outline-none resize-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-ink mb-1">Location / Ward</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !description.trim()}
                className="px-5 py-2 text-xs font-bold text-white bg-saffron-action hover:bg-[#e68a2e] rounded shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                <span>{submitting ? 'Submitting...' : 'Submit Grievance Now'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const Home = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, isOfficer } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isOfficeLocatorOpen, setIsOfficeLocatorOpen] = useState(false);
  const [isQuickLodgeOpen, setIsQuickLodgeOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/schemes?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleCategoryClick = (query) => {
    navigate(`/schemes?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="bg-[#f8f9fa] min-h-screen font-sans text-slate-900 flex flex-col antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Header with Top Utility Bar */}
      <Header showLanguageSelector={true} showSimpleMode={true} />

      {/* Office Locator Modal & Quick Lodge Modal */}
      <OfficeLocatorModal
        isOpen={isOfficeLocatorOpen}
        onClose={() => setIsOfficeLocatorOpen(false)}
      />
      <QuickLodgeModal
        isOpen={isQuickLodgeOpen}
        onClose={() => setIsQuickLodgeOpen(false)}
      />

      {/* ========================================================================= */}
      {/* CASE A: LOGGED-IN CITIZEN HOME DASHBOARD                                  */}
      {/* ========================================================================= */}
      {isAuthenticated && !isOfficer ? (
        <main id="main-content" className="flex-grow max-w-[1440px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-6 md:py-8 flex flex-col gap-6 pb-24 md:pb-16 animate-fadeIn">
          {/* Welcome User Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200 pb-4">
            <div>
              <h1 className="font-serif text-2xl md:text-3xl text-navy-ink font-bold">
                {t('home.welcome_back')}, {user.name || t('header.citizen')}
              </h1>
              <p className="text-slate-600 text-xs md:text-sm mt-0.5">
                {t('home.dashboard_desc')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsQuickLodgeOpen(true)}
              className="px-4 py-2 bg-saffron-action hover:bg-[#e68a2e] text-white rounded-xs text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs cursor-pointer border-0"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              <span>{t('home.file_new_btn')}</span>
            </button>
          </div>

          {/* 1. Active Grievance Status Card with 4-stage Stepper */}
          <section className="bg-surface-white border border-slate-300 rounded-xs p-5 md:p-6 shadow-2xs border-t-4 border-t-saffron-action">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-lg text-navy-ink font-bold">
                    {t('home.active_grievance')}
                  </h2>
                  <span className="px-2 py-0.5 rounded-none bg-saffron-action/10 text-saffron-action text-xs font-bold border border-saffron-action/30">
                    {t('home.in_progress')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Registration Number: <strong className="text-navy-ink font-mono">TICK-8F4A2C</strong> • Submitted 12 Oct 2024
                </p>
              </div>
              <Link
                to="/track?id=TICK-8F4A2C"
                className="text-xs font-bold text-navy-ink hover:underline flex items-center gap-1 no-underline bg-slate-50 px-3 py-1.5 rounded-xs border border-slate-300 hover:bg-slate-100"
              >
                <span>{t('home.view_timeline')}</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>

            {/* Stepper (Filed -> Routed -> In Progress -> Resolved) */}
            <div className="py-4">
              <div className="relative flex justify-between items-center w-full max-w-2xl mx-auto px-4">
                {/* Connector Line Background */}
                <div className="absolute top-1/2 left-8 right-8 h-1 bg-slate-200 -z-0 -translate-y-1/2" />
                {/* Active Connector Progress Line */}
                <div className="absolute top-1/2 left-8 w-[66%] h-1 bg-growth-green -z-0 -translate-y-1/2 transition-all" />

                {/* Stage 1: Filed */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className="w-8 h-8 rounded-full bg-growth-green text-white flex items-center justify-center shadow-2xs">
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </div>
                  <span className="text-[11px] font-bold text-navy-ink">{t('home.filed')}</span>
                </div>

                {/* Stage 2: Routed */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className="w-8 h-8 rounded-full bg-growth-green text-white flex items-center justify-center shadow-2xs">
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </div>
                  <span className="text-[11px] font-bold text-navy-ink">{t('home.routed')}</span>
                </div>

                {/* Stage 3: In Progress */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className="w-8 h-8 rounded-full bg-surface-white border-2 border-saffron-action text-saffron-action flex items-center justify-center shadow-2xs animate-pulse">
                    <span className="material-symbols-outlined text-[16px]">pending</span>
                  </div>
                  <span className="text-[11px] font-bold text-saffron-action">{t('home.in_progress')}</span>
                </div>

                {/* Stage 4: Resolved */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className="w-8 h-8 rounded-full bg-surface-white border-2 border-slate-300 text-slate-400 flex items-center justify-center shadow-2xs">
                    <span className="material-symbols-outlined text-[16px]">done_all</span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{t('home.resolved')}</span>
                </div>
              </div>
            </div>

            {/* AI Routing Explanation */}
            <div className="mt-4 bg-slate-50 p-3 rounded-xs border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
              <span className="material-symbols-outlined text-navy-ink text-[18px] shrink-0 mt-0.5">
                psychology
              </span>
              <div>
                <strong className="text-navy-ink font-semibold">{t('home.ai_routing_summary')}:</strong> Routed to{' '}
                <span className="font-bold text-navy-ink">Roads and Footpaths Department</span> based on detected asphalt fissure & pothole cluster at 18th Cross Road, Malleshwaram.
              </div>
            </div>
          </section>

          {/* 2. Grid: Four Quick Actions (Left) + Real Leaflet Heatmap (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 4 Quick Actions */}
            <section className="lg:col-span-5 flex flex-col gap-3">
              <h2 className="font-serif text-lg text-navy-ink font-bold">
                {t('home.quick_actions')}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {/* 1. File with Evidence */}
                <button
                  type="button"
                  onClick={() => setIsQuickLodgeOpen(true)}
                  className="bg-surface-white border border-slate-300 hover:border-navy-ink rounded-xs p-4 shadow-2xs hover:shadow-sm transition-all flex flex-col items-center text-center gap-2 group cursor-pointer border-0"
                >
                  <div className="w-11 h-11 rounded-none bg-saffron-action/10 text-saffron-action flex items-center justify-center border border-saffron-action/20">
                    <span className="material-symbols-outlined text-[22px]">upload_file</span>
                  </div>
                  <span className="text-xs font-bold text-navy-ink">{t('home.file_with_evidence')}</span>
                  <span className="text-[10px] text-slate-500">{t('home.file_evidence_sub')}</span>
                </button>

                {/* 2. Find Nearest Office */}
                <button
                  type="button"
                  onClick={() => setIsOfficeLocatorOpen(true)}
                  className="bg-surface-white border border-slate-300 hover:border-navy-ink rounded-xs p-4 shadow-2xs hover:shadow-sm transition-all flex flex-col items-center text-center gap-2 group cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-none bg-navy-ink/10 text-navy-ink flex items-center justify-center border border-navy-ink/20">
                    <span className="material-symbols-outlined text-[22px]">location_on</span>
                  </div>
                  <span className="text-xs font-bold text-navy-ink">{t('home.find_nearest_office')}</span>
                  <span className="text-[10px] text-slate-500">{t('home.office_sub')}</span>
                </button>

                {/* 3. Browse Schemes */}
                <Link
                  to="/schemes"
                  className="bg-surface-white border border-slate-300 hover:border-navy-ink rounded-xs p-4 shadow-2xs hover:shadow-sm transition-all flex flex-col items-center text-center gap-2 group no-underline"
                >
                  <div className="w-11 h-11 rounded-none bg-growth-green/10 text-growth-green flex items-center justify-center border border-growth-green/20">
                    <span className="material-symbols-outlined text-[22px]">bookmark</span>
                  </div>
                  <span className="text-xs font-bold text-navy-ink">{t('home.browse_schemes_title')}</span>
                  <span className="text-[10px] text-slate-500">{t('home.browse_schemes_sub')}</span>
                </Link>

                {/* 4. Ask Assistant */}
                <Link
                  to="/assistant"
                  className="bg-surface-white border border-slate-300 hover:border-navy-ink rounded-xs p-4 shadow-2xs hover:shadow-sm transition-all flex flex-col items-center text-center gap-2 group no-underline"
                >
                  <div className="w-11 h-11 rounded-none bg-primary-container/40 text-navy-ink flex items-center justify-center border border-navy-ink/20">
                    <span className="material-symbols-outlined text-[22px]">smart_toy</span>
                  </div>
                  <span className="text-xs font-bold text-navy-ink">{t('home.ask_assistant_title')}</span>
                  <span className="text-[10px] text-slate-500">{t('home.ask_assistant_sub')}</span>
                </Link>
              </div>
            </section>

            {/* 3. Real Geographic Issue Heatmap */}
            <section id="heatmap" className="lg:col-span-7 bg-surface-white border border-slate-300 rounded-xs p-5 shadow-2xs border-t-4 border-t-navy-ink flex flex-col justify-between">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h2 className="font-serif text-lg text-navy-ink font-bold">
                    {t('home.heatmap_title')}
                  </h2>
                  <p className="text-xs text-slate-600">{t('home.heatmap_desc')}</p>
                </div>
                <div className="flex gap-2 text-[10px] font-bold items-center">
                  <span className="flex items-center gap-1 bg-growth-green/10 text-growth-green px-2 py-0.5 rounded-none border border-growth-green/20">
                    ● {t('home.low')}
                  </span>
                  <span className="flex items-center gap-1 bg-saffron-action/10 text-saffron-action px-2 py-0.5 rounded-none border border-saffron-action/20">
                    ● {t('home.med')}
                  </span>
                  <span className="flex items-center gap-1 bg-error/10 text-error px-2 py-0.5 rounded-none border border-error/20">
                    ● {t('home.high')}
                  </span>
                </div>
              </div>

              {/* Real OpenStreetMap + Density Heat Canvas */}
              <IssueHeatmap height="260px" />
            </section>
          </div>
        </main>
      ) : (
        /* ========================================================================= */
        /* CASE B: PUBLIC HOME SCREEN (OFFICIAL GOVERNMENT PORTAL CONVENTIONS)       */
        /* ========================================================================= */
        <main id="main-content" className="flex-grow max-w-[1350px] w-full mx-auto px-4 sm:px-6 md:px-10 pt-4 md:pt-8 pb-24 md:pb-16 flex flex-col gap-8 md:gap-12">

          {/* ── HERO: GRIEVANCE REDRESSAL CENTRIC HERO ── */}
          <section className="w-full p-6 md:p-10 border border-slate-300 bg-surface-white shadow-2xs animate-fadeUp-1 border-t-4 border-t-saffron-action" aria-label="Portal hero">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Primary Grievance Messaging & CTAs */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-300 text-slate-800 text-[11px] font-semibold tracking-wider uppercase mb-4 self-start">
                  <span className="w-2 h-2 bg-saffron-action inline-block" />
                  <span>{t('home.gov_badge')}</span>
                </div>

                {/* Formal Serif Major Heading */}
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] text-navy-ink font-bold mb-3 tracking-tight leading-[1.2]">
                  {t('home.hero_title')}
                </h1>
                <p className="text-slate-600 text-xs sm:text-sm md:text-base max-w-2xl mb-6 leading-relaxed">
                  {t('home.hero_desc')}
                </p>

                {/* TWO Prominent Hero Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-6">
                  {/* Action 1: File a Grievance (Primary Filled Button) */}
                  <Link
                    to="/file-grievance"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-saffron-action hover:bg-[#e68a2e] text-white text-sm font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all no-underline text-center cursor-pointer border border-saffron-action shrink-0"
                    aria-label="File a Grievance"
                  >
                    <span className="material-symbols-outlined text-[20px]">assignment_late</span>
                    <span>{t('home.file_grievance_btn') || 'File a Grievance'}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>

                  {/* Action 2: Track a Grievance (Secondary Outlined Button) */}
                  <Link
                    to="/track"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-slate-50 text-navy-ink text-sm font-bold uppercase tracking-wider border-2 border-navy-ink transition-all no-underline text-center cursor-pointer shrink-0 shadow-2xs"
                    aria-label="Track a Grievance"
                  >
                    <span className="material-symbols-outlined text-[20px]">manage_search</span>
                    <span>{t('home.track_grievance_btn') || 'Track a Grievance'}</span>
                  </Link>
                </div>

                {/* Key Portal Feature Badges */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-600 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-saffron-action text-[15px]">psychology</span>
                    AI Department Routing
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-navy-ink text-[15px]">lock</span>
                    Anonymous Option
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-growth-green text-[15px]">timer</span>
                    SLA Resolution Guarantee
                  </span>
                </div>
              </div>

              {/* Right Column: Instant Grievance Action Card */}
              <div className="lg:col-span-5 bg-slate-50 border border-slate-300 p-5 md:p-6 shadow-xs relative">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-navy-ink text-[22px]">manage_search</span>
                    <h2 className="font-serif font-bold text-navy-ink text-sm md:text-base">
                      Instant Grievance Lookup
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 bg-growth-green/10 text-growth-green text-[10px] font-bold uppercase tracking-wider border border-growth-green/20">
                    Live Status
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 mb-3">
                  Check your submitted complaint status or lodge a new issue using voice dictation.
                </p>

                {/* Embedded Track Widget */}
                <TrackWidget />

                <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-[11px]">
                  <span className="text-slate-500 font-medium">Need voice complaint dictation?</span>
                  <button
                    type="button"
                    onClick={() => setIsQuickLodgeOpen(true)}
                    className="text-saffron-action font-bold hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                  >
                    <span className="material-symbols-outlined text-[14px]">mic</span>
                    <span>Quick Voice Lodge</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ── SECONDARY FEATURE: SEARCH & SCHEMES DISCOVERY ── */}
          <section className="w-full p-6 md:p-8 border border-slate-200 bg-slate-50/80 shadow-2xs animate-fadeUp-2" aria-label="Search government schemes">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="material-symbols-outlined text-navy-ink text-[20px]">search</span>
                <h2 className="font-serif font-bold text-navy-ink text-base md:text-lg">
                  Find Government Schemes & Services
                </h2>
              </div>
              <p className="text-xs text-slate-600 mb-4">
                Explore central and state welfare programs, subsidies, and citizen support schemes.
              </p>

              {/* Scheme Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative w-full border border-slate-300 bg-surface-white shadow-2xs flex items-center"
                role="search"
                aria-label="Search government schemes"
              >
                <span className="material-symbols-outlined pl-3.5 text-slate-500 pointer-events-none" aria-hidden="true">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('home.search_placeholder')}
                  className="w-full pl-3 pr-32 py-3 bg-transparent text-xs sm:text-sm text-slate-900 focus:outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-navy-ink hover:bg-[#072a4d] text-white px-4 sm:px-6 py-2 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t('home.search_btn')}
                </button>
              </form>

              {/* Popular Categories */}
              <div className="mt-4 flex flex-wrap gap-2" role="navigation" aria-label="Popular service categories">
                <span className="text-[11px] text-slate-500 font-semibold self-center mr-1 hidden sm:inline">{t('home.popular')}</span>
                {POPULAR_CATEGORIES.map((cat) => (
                  <button
                    key={cat.query}
                    type="button"
                    onClick={() => handleCategoryClick(cat.query)}
                    className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 hover:border-navy-ink hover:text-navy-ink transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink"
                    aria-label={`Browse ${cat.label} schemes`}
                  >
                    <span className="material-symbols-outlined text-[13px] text-slate-500" aria-hidden="true">{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ── STATISTICS STRIP ── */}
          <section className="bg-slate-50 border border-slate-200 animate-fadeUp-1" aria-label="Portal statistics">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-200">
              <div className="p-5 md:p-6">
                <p className="font-serif text-2xl md:text-3xl font-bold text-navy-ink">
                  <AnimatedCounter target={14820} suffix="+" />
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-600 uppercase tracking-wider mt-1">
                  Grievances Disposed
                </p>
              </div>
              <div className="p-5 md:p-6">
                <p className="font-serif text-2xl md:text-3xl font-bold text-growth-green">
                  <AnimatedCounter target={4700} suffix="+" />
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-600 uppercase tracking-wider mt-1">
                  {t('home.stats_schemes')}
                </p>
                <p className="text-[10px] text-slate-500 italic mt-0.5">{t('home.stats_schemes_sub')}</p>
              </div>
              <div className="p-5 md:p-6">
                <p className="font-serif text-2xl md:text-3xl font-bold text-saffron-action">
                  <AnimatedCounter target={94} suffix=".2%" />
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-600 uppercase tracking-wider mt-1">
                  SLA Resolution Rate
                </p>
              </div>
              <div className="p-5 md:p-6">
                <p className="font-serif text-2xl md:text-3xl font-bold text-navy-ink">
                  &lt; 48 hrs
                </p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-600 uppercase tracking-wider mt-1">
                  Avg Action Time
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 text-center py-2 italic border-t border-slate-200" aria-label="These are illustrative prototype metrics">
              {t('home.stats_disclaimer')}
            </p>
          </section>

          {/* ── SERVICE CARDS ── */}
          <section className="animate-fadeUp-2" aria-label="Primary citizen services">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {/* Card 1: Browse Schemes — Navy */}
              <Link
                to="/schemes"
                className="block bg-surface-white border border-slate-200 border-t-4 border-t-navy-ink p-6 shadow-2xs hover:shadow-md hover:border-navy-ink/60 transition-all group no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-ink"
                aria-label="Browse Government Schemes"
              >
                <div className="w-10 h-10 bg-navy-ink/10 flex items-center justify-center mb-4 text-navy-ink border border-navy-ink/20" aria-hidden="true">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
                </div>
                <h3 className="font-serif text-sm md:text-base text-navy-ink font-bold mb-2">
                  {t('home.browse_schemes_title')}
                </h3>
                <p className="text-[11px] text-slate-600 mb-4 leading-relaxed">
                  {t('home.browse_schemes_desc')}
                </p>
                <div className="flex items-center text-navy-ink text-[11px] font-bold group-hover:translate-x-1 transition-transform">
                  <span>{t('home.view_catalog')}</span>
                  <span className="material-symbols-outlined ml-1 text-[14px]" aria-hidden="true">arrow_forward</span>
                </div>
              </Link>

              {/* Card 2: File a Grievance — Saffron */}
              <Link
                to="/file-grievance"
                className="block bg-surface-white border border-slate-200 border-t-4 border-t-saffron-action p-6 shadow-2xs hover:shadow-md hover:border-saffron-action/60 transition-all group no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-action"
                aria-label="File a civic grievance"
              >
                <div className="w-10 h-10 bg-saffron-action/10 flex items-center justify-center mb-4 text-saffron-action border border-saffron-action/20" aria-hidden="true">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>assignment_late</span>
                </div>
                <h3 className="font-serif text-sm md:text-base text-navy-ink font-bold mb-2">
                  {t('home.file_grievance_title')}
                </h3>
                <p className="text-[11px] text-slate-600 mb-4 leading-relaxed">
                  {t('home.file_grievance_desc')}
                </p>
                <div className="flex items-center text-saffron-action text-[11px] font-bold group-hover:translate-x-1 transition-transform">
                  <span>{t('home.start_process')}</span>
                  <span className="material-symbols-outlined ml-1 text-[14px]" aria-hidden="true">arrow_forward</span>
                </div>
                <div className="mt-3 inline-flex items-center px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] uppercase font-bold tracking-wider border border-slate-200">
                  {t('home.anonymous_mode')}
                </div>
              </Link>

              {/* Card 3: Track Grievance — Navy (darker) */}
              <div className="bg-surface-white border border-slate-200 border-t-4 border-t-[#0a3560] p-6 shadow-2xs hover:shadow-md hover:border-[#0a3560]/40 transition-all" aria-label="Track grievance status">
                <div className="w-10 h-10 bg-[#0a3560]/10 flex items-center justify-center mb-4 text-[#0a3560] border border-[#0a3560]/20" aria-hidden="true">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>manage_search</span>
                </div>
                <h3 className="font-serif text-sm md:text-base text-navy-ink font-bold mb-2">
                  Track Grievance
                </h3>
                <p className="text-[11px] text-slate-600 mb-3 leading-relaxed">
                  Check the real-time status of your submitted grievance or complaint.
                </p>
                <TrackWidget />
              </div>

              {/* Card 4: AI Service Guide — Green */}
              <Link
                to="/assistant"
                className="block bg-surface-white border border-slate-200 border-t-4 border-t-growth-green p-6 shadow-2xs hover:shadow-md hover:border-growth-green/60 transition-all group no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-growth-green"
                aria-label="Ask the Nirvaran AI Service Guide"
              >
                <div className="w-10 h-10 bg-growth-green/10 flex items-center justify-center mb-4 text-growth-green border border-growth-green/20" aria-hidden="true">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>support_agent</span>
                </div>
                <h3 className="font-serif text-sm md:text-base text-navy-ink font-bold mb-2">
                  {t('home.ask_assistant_title')}
                </h3>
                <p className="text-[11px] text-slate-600 mb-3 leading-relaxed">
                  {t('home.ask_assistant_desc')}
                </p>
                <ul className="mb-4 space-y-1" aria-label="AI assistant capabilities">
                  {['Scheme eligibility', 'Document guidance', 'Grievance guidance', 'Policy explanations'].map(cap => (
                    <li key={cap} className="flex items-center gap-1.5 text-[10px] text-slate-600">
                      <span className="w-1.5 h-1.5 bg-growth-green inline-block shrink-0" aria-hidden="true" />
                      {cap}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center text-growth-green text-[11px] font-bold group-hover:translate-x-1 transition-transform">
                  <span>{t('home.start_chat')}</span>
                  <span className="material-symbols-outlined ml-1 text-[14px]" aria-hidden="true">arrow_forward</span>
                </div>
              </Link>
            </div>
          </section>

          {/* ── LOCAL ISSUE HEATMAP ── */}
          <section className="bg-surface-white border border-slate-300 border-t-4 border-t-navy-ink p-5 md:p-6 shadow-2xs animate-fadeUp-3" aria-labelledby="heatmap-heading">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              <div>
                <h2 id="heatmap-heading" className="font-serif text-lg md:text-xl font-bold text-navy-ink flex items-center gap-2">
                  <span className="material-symbols-outlined text-saffron-action" aria-hidden="true">public</span>
                  <span>{t('home.heatmap_title')}</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Real-time municipal grievance density and distribution across Bengaluru zones.
                </p>
              </div>
              <div className="flex gap-2 text-[10px] font-bold items-center flex-wrap">
                <span className="flex items-center gap-1 bg-growth-green/10 text-growth-green px-2 py-0.5 border border-growth-green/20">● {t('home.low')}</span>
                <span className="flex items-center gap-1 bg-saffron-action/10 text-saffron-action px-2 py-0.5 border border-saffron-action/20">● {t('home.med')}</span>
                <span className="flex items-center gap-1 bg-error/10 text-error px-2 py-0.5 border border-error/20">● {t('home.high')}</span>
              </div>
            </div>
            <IssueHeatmap height="360px" />
          </section>

          {/* ── HOW IT WORKS ── */}
          <section className="animate-fadeUp-4" aria-labelledby="how-it-works-heading">
            <h2 id="how-it-works-heading" className="font-serif text-xl md:text-2xl text-navy-ink text-center mb-2 font-bold">
              {t('home.how_it_works')}
            </h2>
            <p className="text-center text-xs text-slate-500 mb-8">The complete citizen journey from complaint to resolution</p>

            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-4" aria-label="5-step citizen journey">
              {[
                { num: 1, color: 'bg-navy-ink', title: 'Connect', desc: 'Register with OTP or file anonymously for secure grievance submission.' },
                { num: 2, color: 'bg-saffron-action', title: 'Submit', desc: 'Provide grievance details, evidence (photo, GPS, audio) and submit.' },
                { num: 3, color: 'bg-[#6d3a9c]', title: 'AI Routing', desc: 'AI identifies the issue type and routes to the correct nodal department.' },
                { num: 4, color: 'bg-[#00695c]', title: 'Track', desc: 'Receive transparent real-time status updates via the portal or SMS.' },
                { num: 5, color: 'bg-growth-green', title: 'Resolve', desc: 'Department acts within SLA. You receive closure confirmation.' },
              ].map((step) => (
                <li key={step.num} className="relative bg-surface-white p-5 border border-slate-300 text-center shadow-2xs flex flex-col items-center">
                  <div className={`w-10 h-10 ${step.color} text-white rounded-full flex items-center justify-center mb-3 font-serif font-bold text-sm shadow-2xs`} aria-hidden="true">
                    {step.num}
                  </div>
                  <h4 className="font-serif text-sm text-navy-ink font-bold mb-1.5">{step.title}</h4>
                  <p className="font-sans text-slate-600 leading-relaxed text-[11px]">{step.desc}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>
      )}

      {/* Official Multi-Column Government Footer */}
      <Footer />

      {/* Mobile Bottom Navigation Component */}
      <BottomNav />
    </div>
  );
};

export default Home;

