import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import Stepper from '../components/Stepper';

const DEFAULT_VIDEOS = [
  {
    id: 'vid-1',
    title: 'How to File a Public Grievance (Step-by-Step Guide)',
    category: 'Grievance Filing',
    duration: '2:15 min',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?w=600&auto=format&fit=crop&q=80',
    description: 'Learn how to describe civic issues, attach photo/voice evidence, and select your ward location.'
  },
  {
    id: 'vid-2',
    title: 'How to File 100% Anonymous Corruption Reports',
    category: 'Anonymous Filing',
    duration: '1:45 min',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    description: 'Protect your identity while reporting bribery or official misconduct with encrypted tokens.'
  },
  {
    id: 'vid-3',
    title: 'Tracking Grievances & Live Offline SMS Notifications',
    category: 'Status Tracking',
    duration: '1:30 min',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    description: 'Track grievance progress via WebSockets and receive real-time SMS status updates on your phone.'
  },
  {
    id: 'vid-4',
    title: 'Nodal Officer Dashboard & Action Resolution Guide',
    category: 'Officer Portal',
    duration: '3:00 min',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80',
    description: 'Guide for government department officials to manage triage queues, reassign cases, and update status.'
  }
];

export const HowItWorks = () => {
  const { t } = useTranslation();
  const [videos, setVideos] = useState(DEFAULT_VIDEOS);
  const [activeVideo, setActiveVideo] = useState(DEFAULT_VIDEOS[0]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoCategory, setNewVideoCategory] = useState('Grievance Filing');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileInputRef = useRef(null);

  const steps = [
    {
      id: 'step-1',
      icon: 'edit_note',
      title: t('how_it_works.step1_title', '1. Submit Grievance'),
      description: t('how_it_works.step1_desc', 'File your grievance with text, voice dictation, or photo evidence.'),
      state: 'completed',
      timestamp: t('how_it_works.step1_label', 'Step 1'),
    },
    {
      id: 'step-2',
      icon: 'smart_toy',
      title: t('how_it_works.step2_title', '2. AI Classification'),
      description: t('how_it_works.step2_desc', 'Groq AI model classifies department and priority level automatically.'),
      state: 'completed',
      timestamp: t('how_it_works.step2_label', 'Step 2'),
    },
    {
      id: 'step-3',
      icon: 'manage_accounts',
      title: t('how_it_works.step3_title', '3. Nodal Officer Assignment'),
      description: t('how_it_works.step3_desc', 'Routed to assigned executive engineer or department commissioner.'),
      state: 'current',
      timestamp: t('how_it_works.step3_label', 'Step 3'),
    },
    {
      id: 'step-4',
      icon: 'notifications_active',
      title: t('how_it_works.step4_title', '4. Real-Time SMS & Sync'),
      description: t('how_it_works.step4_desc', 'Receive offline SMS alerts on your mobile phone on every status update.'),
      state: 'pending',
      timestamp: t('how_it_works.step4_label', 'Step 4'),
    },
    {
      id: 'step-5',
      icon: 'trending_up',
      title: t('how_it_works.step5_title', '5. Automated Escalation'),
      description: t('how_it_works.step5_desc', 'Overdue grievances automatically escalate to senior authorities.'),
      state: 'pending',
      timestamp: t('how_it_works.step5_label', 'Step 5'),
    },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFileName(file.name);
      const videoBlobUrl = URL.createObjectURL(file);
      setNewVideoUrl(videoBlobUrl);
    }
  };

  const handleAddVideoSubmit = (e) => {
    e.preventDefault();
    if (!newVideoTitle.trim()) return;

    const newVid = {
      id: `vid-${Date.now()}`,
      title: newVideoTitle,
      category: newVideoCategory,
      duration: 'User Uploaded',
      videoUrl: newVideoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4',
      thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      description: `User tutorial for ${newVideoCategory}.`
    };

    setVideos((prev) => [newVid, ...prev]);
    setActiveVideo(newVid);
    setShowUploadModal(false);
    setNewVideoTitle('');
    setNewVideoUrl('');
    setUploadedFileName('');
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col antialiased pb-20 md:pb-0">
      <Header showLanguageSelector={true} showSimpleMode={true} />

      <main id="main-content" className="flex-1 w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6 text-xs text-on-surface-variant flex items-center gap-1.5">
          <Link to="/" className="hover:underline text-navy-ink font-semibold">
            {t('nav.home', 'Home')}
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span>Help & Video Navigation Center</span>
        </nav>

        {/* Hero Banner */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-saffron-action/15 flex items-center justify-center text-saffron-action">
                <span className="material-symbols-outlined text-[24px]">ondemand_video</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-navy-ink leading-tight">
                Help & Video Navigation Center
              </h1>
            </div>
            <p className="text-body-md text-on-surface-variant text-sm md:text-base max-w-2xl">
              Watch video tutorials on how to file complaints, track status, report corruption anonymously, and navigate Nirvaran Setu.
            </p>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-saffron-action hover:bg-[#e68a2e] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>Upload Tutorial Video</span>
          </button>
        </div>

        {/* Main Video Player & Playlist Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Active Video Player (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="bg-black rounded-xl overflow-hidden shadow-lg aspect-video relative border border-slate-800">
              <video
                key={activeVideo.id}
                src={activeVideo.videoUrl}
                controls
                autoPlay={false}
                poster={activeVideo.thumbnail}
                className="w-full h-full object-cover"
              >
                Your browser does not support HTML5 video player.
              </video>
            </div>

            <div className="bg-surface-white border border-border-subtle rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-navy-ink/10 text-navy-ink uppercase tracking-wide">
                  {activeVideo.category}
                </span>
                <span className="text-xs text-on-surface-variant font-medium">
                  Duration: {activeVideo.duration}
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-bold text-navy-ink mb-2">
                {activeVideo.title}
              </h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {activeVideo.description}
              </p>
            </div>
          </div>

          {/* Playlist Gallery Sidebar (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h3 className="text-sm font-bold text-navy-ink uppercase tracking-wide flex items-center gap-1.5">
              <span className="material-symbols-outlined text-saffron-action text-[18px]">playlist_play</span>
              <span>Tutorial Playlist ({videos.length})</span>
            </h3>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {videos.map((vid) => {
                const isActive = vid.id === activeVideo.id;
                return (
                  <div
                    key={vid.id}
                    onClick={() => setActiveVideo(vid)}
                    className={`p-3 rounded-lg border flex gap-3 cursor-pointer transition-all ${
                      isActive
                        ? 'bg-primary-container/20 border-navy-ink ring-1 ring-navy-ink'
                        : 'bg-surface-white border-border-subtle hover:border-navy-ink/40'
                    }`}
                  >
                    <div className="w-24 h-16 rounded overflow-hidden relative shrink-0 bg-slate-200">
                      <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-[20px]">play_circle</span>
                      </div>
                    </div>
                    <div className="flex flex-col justify-center overflow-hidden">
                      <span className="text-xs font-bold text-navy-ink line-clamp-2 leading-snug">
                        {vid.title}
                      </span>
                      <span className="text-[11px] text-on-surface-variant mt-1 font-medium">
                        {vid.category} • {vid.duration}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Portal Lifecycle Stepper */}
        <div className="bg-surface-white border border-border-subtle rounded-xl shadow-sm p-6 md:p-8 border-t-4 border-t-navy-ink mb-8">
          <Stepper steps={steps} title="Platform Lifecycle & Governance Framework" />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/file-grievance"
            className="flex-1 bg-saffron-action text-white py-3.5 rounded-lg font-bold text-sm hover:bg-[#e68a2e] transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">edit_note</span>
            <span>File a Grievance Now</span>
          </Link>
          <Link
            to="/track"
            className="flex-1 bg-surface-white border border-navy-ink text-navy-ink py-3.5 rounded-lg font-bold text-sm hover:bg-surface-container transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">analytics</span>
            <span>Track Existing Complaint</span>
          </Link>
        </div>
      </main>

      {/* Upload Video Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-navy-ink/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-white rounded-lg max-w-md w-full p-6 shadow-2xl border border-border-subtle animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-navy-ink text-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-saffron-action">video_call</span>
                <span>Upload Navigation Tutorial Video</span>
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-on-surface-variant hover:text-navy-ink font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVideoSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-navy-ink block mb-1">Video Title:</label>
                <input
                  type="text"
                  required
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder="e.g. How to use Scheme Discovery Portal"
                  className="w-full p-2.5 border border-border-subtle rounded text-xs font-medium outline-none focus:border-navy-ink"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-navy-ink block mb-1">Category:</label>
                <select
                  value={newVideoCategory}
                  onChange={(e) => setNewVideoCategory(e.target.value)}
                  className="w-full p-2.5 border border-border-subtle rounded text-xs font-bold text-navy-ink outline-none"
                >
                  <option value="Grievance Filing">Grievance Filing</option>
                  <option value="Anonymous Filing">Anonymous Filing</option>
                  <option value="Status Tracking">Status Tracking</option>
                  <option value="Officer Portal">Officer Portal</option>
                  <option value="Scheme Discovery">Scheme Discovery</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-ink block mb-1">Upload Video File (.mp4, .webm) or Paste URL:</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 border border-border-subtle bg-surface-container hover:bg-surface-container-high rounded text-xs font-bold text-navy-ink cursor-pointer"
                  >
                    Select Local Video File
                  </button>
                  {uploadedFileName && (
                    <span className="text-xs text-growth-green font-bold flex items-center truncate">
                      ✓ {uploadedFileName}
                    </span>
                  )}
                </div>
                <input
                  type="url"
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  placeholder="Or paste video URL (e.g. https://domain.com/video.mp4)"
                  className="w-full p-2.5 border border-border-subtle rounded text-xs outline-none focus:border-navy-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-border-subtle bg-surface text-on-surface-variant rounded text-xs font-bold hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-saffron-action hover:bg-[#e68a2e] text-white rounded text-xs font-bold shadow-xs cursor-pointer"
                >
                  Add Video to Gallery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default HowItWorks;
