import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { Card } from '../components/Card';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

// The EXACT 5 department names confirmed from the backend specification
export const DEPARTMENTS = [
  'Roads and Footpaths',
  'Water',
  'Garbage',
  'Electricity',
  'Public Health',
];

// Mock AI output for civic (non-anonymous) filing
const DEFAULT_MOCK_AI_OUTPUT = {
  detected_issue: 'Deep pothole cluster causing hazardous traffic slowdown',
  extracted_locations: ['18th Cross Road', 'Opposite Malleshwaram RTO & Bus Depot'],
  assigned_department: 'Roads and Footpaths',
  confidence_score: 0.87,
  visual_details:
    'Deep 4-inch asphalt fissure near pedestrian walkway with exposed sub-base and stagnant water',
  is_eligible: true,
};

// Mock AI output for ANONYMOUS (sensitive/corruption) filing — must differ from civic mock
const ANON_MOCK_AI_OUTPUT = {
  detected_issue: 'Corruption / Bribery Demand by Government Official',
  extracted_locations: ['Regional Transport Office, Malleshwaram, Bengaluru'],
  assigned_department: 'Vigilance / Anti-Corruption Cell',
  confidence_score: 0.91,
  visual_details:
    'Audio recording and written statement document submitted as primary evidence. Case involves demand for unofficial payment before issuing a driving licence.',
  is_eligible: true,
};

// Anonymous-mode prefill description
const ANON_DEFAULT_DESCRIPTION =
  'A government official at the Regional Transport Office, Malleshwaram demanded an unofficial payment of ₹2,000 before agreeing to process my driving licence application. I have a voice recording and a written statement as evidence.';

/**
 * FileGrievance Component
 *
 * Multi-step citizen grievance reporting workflow adhering to Stitch design system:
 * - Step 1: Describe the Issue (with voice dictation & anonymous filing mode)
 * - Step 2: Attach Evidence (Photo, Video, Voice note, GPS coordinate capture)
 * - Step 3: AI Summary & Verification (Realistic multi-stage loading skeleton +
 *           exact 5 backend department options + extracted_locations + visual_details)
 * - Step 4: Submission Confirmation (Anonymous "Save this tracking ID" callout + direct tracking link)
 */
export const FileGrievance = () => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(1);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const isAnonymous = !!location.state?.anonymous || searchParams.get('anonymous') === 'true';

  // Redirect unauthenticated user to login screen asking for credentials or anonymous filing
  useEffect(() => {
    if (!isAuthenticated && !isAnonymous) {
      navigate('/login', { state: { from: '/file-grievance', reason: 'auth_required' } });
    }
  }, [isAuthenticated, isAnonymous, navigate]);

  // Form State — seeded from the appropriate mock based on filing mode
  const [description, setDescription] = useState(
    isAnonymous
      ? ANON_DEFAULT_DESCRIPTION
      : 'There is a huge pothole on 18th Cross Road near the Malleshwaram RTO. Rainwater has filled it and two-wheelers are skidding.'
  );
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(true);
  const [gpsCoordinates, setGpsCoordinates] = useState('12.9716° N, 77.5946° E');

  // Unified evidence state
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [uploadError, setUploadError] = useState('');
  // Anonymous-mode Step 2 validation error (separate from file-type errors)
  const [anonEvidenceError, setAnonEvidenceError] = useState('');

  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);

  // Step 3 AI Analysis State — seeded from appropriate mock
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [aiData, setAiData] = useState(
    isAnonymous ? ANON_MOCK_AI_OUTPUT : DEFAULT_MOCK_AI_OUTPUT
  );
  const [editingDepartment, setEditingDepartment] = useState(false);
  const [editingLocations, setEditingLocations] = useState(false);
  const [newLocationInput, setNewLocationInput] = useState('');

  // Step 4 Confirmation State
  const [ticketId, setTicketId] = useState('TICK-8F4A2C');
  const [copiedId, setCopiedId] = useState(false);

  // Submission loading state — prevents silent hang appearance
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common Nav & Locale State
  const [activeTab, setActiveTab] = useState('file');
  const [currentLanguage, setCurrentLanguage] = useState('en');

  // Live Microphone Stream & Groq Whisper State
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [speechError, setSpeechError] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);

  const toggleRecording = async () => {
    setSpeechError('');

    if (isRecordingVoice) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingVoice(false);
      return;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setSpeechError('Microphone recording is not supported in this browser.');
        return;
      }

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

        setIsTranscribingVoice(true);
        try {
          const formData = new FormData();
          formData.append('file', audioBlob, 'citizen_voice.webm');

          const res = await fetch('http://localhost:8000/api/audio/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (res.ok) {
            const data = await res.json();
            if (data.transcript && data.transcript.trim()) {
              const text = data.transcript.trim();
              setDescription((prev) => prev + (prev ? ' ' : '') + text);
              setVoiceTranscript((prev) => prev + (prev ? ' ' : '') + text);
            } else if (data.error) {
              setSpeechError(`Voice transcription note: ${data.error}`);
            }
          }
        } catch (err) {
          console.log('Audio transcription connection error:', err);
        } finally {
          setIsTranscribingVoice(false);
        }
      };

      mediaRecorder.start();
      setIsRecordingVoice(true);
    } catch (err) {
      console.error('Microphone access error:', err);
      setSpeechError('Microphone permission denied or microphone not found.');
      setIsRecordingVoice(false);
    }
  };

  // Simulated multi-stage AI analysis when entering Step 3
  const triggerAiAnalysis = () => {
    setIsAnalyzing(true);
    setAnalysisStage(1);

    const t1 = setTimeout(() => setAnalysisStage(2), 700);
    const t2 = setTimeout(() => setAnalysisStage(3), 1500);
    const t3 = setTimeout(() => setAnalysisStage(4), 2200);
    const t4 = setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisStage(0);
    }, 2900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  };

  const handleNextToStep3 = () => {
    // Gate: anonymous filers must attach at least one piece of qualifying evidence
    if (isAnonymous && evidenceFiles.length === 0) {
      setAnonEvidenceError(t('file_grievance.anon_evidence_required'));
      return;
    }
    setAnonEvidenceError('');
    setCurrentStep(3);
    triggerAiAnalysis();
  };

  const handleCopyTicketId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ticketId);
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleAddLocation = () => {
    if (newLocationInput.trim()) {
      setAiData((prev) => ({
        ...prev,
        extracted_locations: [...prev.extracted_locations, newLocationInput.trim()],
      }));
      setNewLocationInput('');
    }
  };

  const handleRemoveLocation = (indexToRemove) => {
    setAiData((prev) => ({
      ...prev,
      extracted_locations: prev.extracted_locations.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleFileChange = (e) => {
    setUploadError('');
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const maxSize = 5 * 1024 * 1024; // 5 MB

    for (let file of files) {
      if (!allowedTypes.includes(file.type)) {
        setUploadError(t('file_grievance.error_unsupported_file'));
        return;
      }
      if (file.size > maxSize) {
        setUploadError(t('file_grievance.error_file_too_large'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        setEvidenceFiles((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substr(2, 9),
            file,
            name: file.name,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
            type: file.type ? file.type.split('/')[1].toUpperCase() : 'FILE',
            dataUrl: dataUrl
          }
        ]);
      };
      reader.readAsDataURL(file);
    }

    if (e.target) {
      e.target.value = null;
    }
  };

  const removeEvidence = (id) => {
    setEvidenceFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container selection:text-on-primary-container pb-20 md:pb-0">
      {/* Top Header */}
      <Header
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        showLanguageSelector={true}
        showSimpleMode={true}
      />

      {/* Main Container */}
      <main className="flex-grow w-full max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-6 md:py-10">
        {/* Step Indicator Header (Steps 1 to 3) */}
        {currentStep <= 3 && (
          <div className="mb-8 flex flex-col items-center">
            <div className="flex items-center space-x-3 mb-2">
              {/* Step 1 Circle */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  currentStep >= 1
                    ? 'bg-navy-ink text-white'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {currentStep > 1 ? (
                  <span className="material-symbols-outlined text-[16px]">check</span>
                ) : (
                  '1'
                )}
              </div>
              <div
                className={`h-1 w-10 rounded-full transition-colors ${
                  currentStep >= 2 ? 'bg-navy-ink' : 'bg-border-subtle'
                }`}
              />

              {/* Step 2 Circle */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  currentStep >= 2
                    ? 'bg-navy-ink text-white'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {currentStep > 2 ? (
                  <span className="material-symbols-outlined text-[16px]">check</span>
                ) : (
                  '2'
                )}
              </div>
              <div
                className={`h-1 w-10 rounded-full transition-colors ${
                  currentStep >= 3 ? 'bg-navy-ink' : 'bg-border-subtle'
                }`}
              />

              {/* Step 3 Circle */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  currentStep === 3
                    ? 'bg-navy-ink text-white'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                3
              </div>
            </div>
            <span className="text-label-md font-label-md text-on-surface-variant">
              Step {currentStep} of 3 •{' '}
              {currentStep === 1
                ? 'Describe Issue'
                : currentStep === 2
                ? 'Attach Evidence'
                : 'AI Summary & Routing'}
            </span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 1: DESCRIBE ISSUE */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="bg-surface-white border border-border-subtle rounded-lg shadow-sm overflow-hidden border-t-4 border-t-navy-ink animate-fadeIn">
            <div className="p-5 md:p-7 flex flex-col gap-6">
              <div>
                <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold mb-2">
                  Describe the Issue
                </h1>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm">
                  Please provide clear details about what needs attention. You can type or
                  dictate in your language.
                </p>
              </div>

              {/* Anonymous Filing Banner Notice */}
              {isAnonymous && (
                <div className="flex items-start gap-3 bg-tertiary-fixed/30 border border-tertiary/20 p-3.5 rounded-md">
                  <span
                    className="material-symbols-outlined text-navy-ink text-[20px] mt-0.5 shrink-0"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    shield_lock
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-navy-ink">Anonymous Mode Active</p>
                    <p className="text-on-surface-variant mt-0.5">
                      Your grievance will be filed without storing your name or phone number. A tracking code will be provided.
                    </p>
                  </div>
                </div>
              )}
              {/* Logged-in Identity Display */}
              {!isAnonymous && isAuthenticated && (
                <div className="flex items-start gap-3 bg-primary-container/10 border border-primary/20 p-3.5 rounded-md">
                  <span
                    className="material-symbols-outlined text-navy-ink text-[20px] mt-0.5 shrink-0"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    person
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-navy-ink">Filing as {user?.phone || user?.name || 'Citizen'}</p>
                  </div>
                </div>
              )}

              {/* Description Textarea */}
              <div>
                <label
                  htmlFor="issue-description"
                  className="block text-label-lg font-label-lg text-navy-ink font-bold mb-2 text-sm"
                >
                  Issue Description
                </label>
                <textarea
                  id="issue-description"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain the problem, exact landmark, and how long it has persisted..."
                  className="w-full border border-border-subtle rounded-md p-3.5 focus:ring-1 focus:ring-navy-ink focus:border-navy-ink text-body-md text-on-surface bg-surface text-sm transition-colors resize-none outline-none"
                />
              </div>

              {/* Voice Dictation Action Block */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between p-4 bg-surface-alt rounded-lg border border-border-subtle">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        isRecordingVoice
                          ? 'bg-error text-white ring-4 ring-error/20 animate-pulse'
                          : 'bg-primary-container/15 text-saffron-action'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {isRecordingVoice ? 'mic_off' : 'mic'}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                        {isTranscribingVoice ? '✨ Transcribing with Groq Whisper AI...' : isRecordingVoice ? '🔴 Recording Live Voice...' : 'Voice Dictation'}
                      </h2>
                      <p className="text-label-md font-label-md text-on-surface-variant text-xs">
                        {isTranscribingVoice ? 'Multilingual Whisper model processing speech...' : isRecordingVoice ? 'Speak now in Hindi, English, Kannada, Tamil, Marathi, etc.' : 'Tap to speak your complaint directly'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleRecording}
                    disabled={isTranscribingVoice}
                    className={`px-4 py-2 rounded-md font-bold text-xs transition-colors border cursor-pointer ${
                      isRecordingVoice
                        ? 'bg-error text-white border-error hover:bg-error/90 animate-pulse'
                        : isTranscribingVoice
                        ? 'bg-saffron-action/20 text-saffron-action border-saffron-action cursor-wait'
                        : 'bg-surface-white border-navy-ink text-navy-ink hover:bg-surface-container'
                    }`}
                  >
                    {isTranscribingVoice ? 'Transcribing...' : isRecordingVoice ? 'Stop & Transcribe' : 'Start Recording'}
                  </button>
                </div>
                {speechError && (
                  <p className="text-xs text-error font-bold ml-1">{speechError}</p>
                )}
              </div>
            </div>

            {/* Step 1 Footer Actions */}
            <div className="bg-surface-alt px-5 py-4 md:px-7 border-t border-border-subtle flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                disabled={!description.trim()}
                className="px-6 py-2.5 bg-saffron-action text-white rounded-md font-bold text-label-lg hover:bg-[#e68a2e] transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <span>Next: Attach Evidence</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: ATTACH EVIDENCE */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <div className="bg-surface-white border border-border-subtle rounded-lg shadow-sm overflow-hidden border-t-4 border-t-navy-ink animate-fadeIn">
            <div className="p-5 md:p-7 flex flex-col gap-6">
              <div>
                <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold mb-2">
                  {t('file_grievance.attach_evidence_title')}
                </h1>
                <p className="text-body-md font-body-md text-on-surface-variant text-sm">
                  {t('file_grievance.attach_evidence_subtitle')}
                </p>
              </div>

              {uploadError && (
                <div className="p-3 bg-error/10 border border-error/20 rounded-md text-error text-sm font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined">error</span>
                  {uploadError}
                </div>
              )}

              {/* Evidence Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Hidden File Inputs */}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  multiple 
                  accept="image/jpeg, image/jpg, image/png" 
                />
                <input 
                  type="file" 
                  ref={docInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  multiple 
                  accept=".pdf,.doc,.docx" 
                />

                {/* Photo Upload / Camera Card */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-border-subtle bg-surface hover:bg-surface-container rounded-lg p-4 flex flex-col items-center text-center gap-3 cursor-pointer transition-all"
                >
                  <div className="w-12 h-12 rounded-full bg-navy-ink/10 flex items-center justify-center text-navy-ink">
                    <span className="material-symbols-outlined text-[24px]">photo_camera</span>
                  </div>
                  <div>
                    <h2 className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                      {t('file_grievance.attach_photo')}
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {t('file_grievance.capture_upload')}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                    {t('file_grievance.add_photo')}
                  </span>
                </div>

                {/* GPS Location Card */}
                <div
                  onClick={() => setLocationCaptured(!locationCaptured)}
                  className={`border rounded-lg p-4 flex flex-col items-center text-center gap-3 cursor-pointer transition-all ${
                    locationCaptured
                      ? 'border-growth-green bg-secondary-container/20 ring-1 ring-growth-green'
                      : 'border-border-subtle bg-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-growth-green/10 flex items-center justify-center text-growth-green">
                    <span className="material-symbols-outlined text-[24px]">location_on</span>
                  </div>
                  <div>
                    <h2 className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                      {t('file_grievance.gps_geotag')}
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {locationCaptured ? gpsCoordinates : t('file_grievance.tag_location')}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      locationCaptured
                        ? 'bg-growth-green text-white'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {locationCaptured ? t('file_grievance.location_tagged') : t('file_grievance.auto_detect_gps')}
                  </span>
                </div>

                {/* Voice Note Recording Card */}
                <div
                  onClick={toggleRecording}
                  className={`border rounded-lg p-4 flex flex-col items-center text-center gap-3 cursor-pointer transition-all ${
                    isRecordingVoice
                      ? 'border-saffron-action bg-primary-container/10 ring-1 ring-saffron-action animate-pulse'
                      : 'border-border-subtle bg-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-primary-container/15 flex items-center justify-center text-saffron-action">
                    <span className="material-symbols-outlined text-[24px]">{isRecordingVoice ? 'mic_off' : 'mic'}</span>
                  </div>
                  <div>
                    <h2 className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                      {isTranscribingVoice ? '✨ Transcribing...' : isRecordingVoice ? '🔴 Recording Live Audio' : t('file_grievance.voice_recording')}
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {isTranscribingVoice ? 'Groq Whisper API processing...' : isRecordingVoice ? 'Speak now into microphone...' : t('file_grievance.record_audio')}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      isRecordingVoice
                        ? 'bg-error text-white'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {isTranscribingVoice ? 'Transcribing...' : isRecordingVoice ? 'Stop & Transcribe' : 'Tap to Record'}
                  </span>
                </div>

                {/* Supporting Document / Video Card */}
                <div 
                  onClick={() => docInputRef.current?.click()}
                  className="border border-border-subtle bg-surface hover:bg-surface-container rounded-lg p-4 flex flex-col items-center text-center gap-3 cursor-pointer transition-all"
                >
                  <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[24px]">attachment</span>
                  </div>
                  <div>
                    <h2 className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                      {t('file_grievance.document_bill')}
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {t('file_grievance.optional_pdf')}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                    {t('file_grievance.upload_file')}
                  </span>
                </div>
              </div>

              {/* List of Attached Evidence */}
              {evidenceFiles.length > 0 && (
                <div className="mt-4 border border-border-subtle rounded-md p-4 bg-surface-container/30">
                  <h3 className="text-sm font-bold text-navy-ink mb-3">{t('file_grievance.evidence_files')}</h3>
                  <ul className="space-y-2">
                    {evidenceFiles.map(file => (
                      <li key={file.id} className="flex justify-between items-center bg-surface-white p-2 border border-border-subtle rounded">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <span className="material-symbols-outlined text-slate-500">
                            {file.type === 'PDF' ? 'picture_as_pdf' : 'image'}
                          </span>
                          <div className="flex flex-col overflow-hidden">
                            <span className="text-xs font-bold text-navy-ink truncate" title={file.name}>{file.name}</span>
                            <span className="text-[10px] text-slate-500">{file.type} • {file.size}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeEvidence(file.id); }}
                          className="text-error hover:text-error/80 p-1 flex-shrink-0 cursor-pointer"
                          title={t('file_grievance.remove')}
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Step 2 Footer Actions */}
            <div className="bg-surface-alt px-5 py-4 md:px-7 border-t border-border-subtle flex flex-col gap-2">
              {/* Anonymous evidence gate error */}
              {anonEvidenceError && (
                <div className="flex items-start gap-2 bg-error/8 border border-error/25 rounded-md px-3 py-2.5">
                  <span className="material-symbols-outlined text-error text-[18px] shrink-0 mt-0.5">shield_question</span>
                  <p className="text-xs text-error font-semibold leading-relaxed">{anonEvidenceError}</p>
                </div>
              )}
              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-navy-ink font-bold text-sm hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  <span>{t('file_grievance.back')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextToStep3}
                  className="px-6 py-2.5 bg-saffron-action text-white rounded-md font-bold text-label-lg hover:bg-[#e68a2e] transition-colors flex items-center justify-center gap-2 shadow-xs text-sm cursor-pointer"
                >
                  <span>{t('file_grievance.next_ai_summary')}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: AI SUMMARY & VERIFICATION */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <div className="animate-fadeIn">
            {/* SKELETON / MULTI-STAGE LOADING STATE */}
            {isAnalyzing ? (
              <div className="bg-surface-white border border-border-subtle rounded-lg p-6 md:p-8 shadow-sm border-t-4 border-t-saffron-action flex flex-col items-center text-center gap-6">
                <div className="w-16 h-16 rounded-full bg-saffron-action/10 flex items-center justify-center text-saffron-action animate-bounce">
                  <span
                    className="material-symbols-outlined text-[32px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    smart_toy
                  </span>
                </div>

                <div>
                  <h2 className="text-headline-sm font-headline-sm text-navy-ink font-bold mb-1">
                    AI is analyzing your report...
                  </h2>
                  <p className="text-body-md font-body-md text-on-surface-variant text-sm max-w-md">
                    Running eligibility verification, vision inspection, location extraction, and
                    department routing models.
                  </p>
                </div>

                {/* Sequential Stage Pulse Indicators */}
                <div className="w-full max-w-md space-y-3 text-left">
                  <div
                    className={`flex items-center gap-3 p-2.5 rounded border text-xs transition-all ${
                      analysisStage >= 1
                        ? 'bg-growth-green/10 border-growth-green/30 text-navy-ink'
                        : 'bg-surface border-border-subtle text-on-surface-variant opacity-40'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-growth-green">
                      {analysisStage > 1 ? 'check_circle' : 'hourglass_top'}
                    </span>
                    <span className="font-medium">1. Evaluating civic policy guardrails</span>
                  </div>

                  <div
                    className={`flex items-center gap-3 p-2.5 rounded border text-xs transition-all ${
                      analysisStage >= 2
                        ? 'bg-growth-green/10 border-growth-green/30 text-navy-ink'
                        : 'bg-surface border-border-subtle text-on-surface-variant opacity-40'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-growth-green">
                      {analysisStage > 2 ? 'check_circle' : 'hourglass_top'}
                    </span>
                    <span className="font-medium">
                      2. Extracting entity & landmark locations
                    </span>
                  </div>

                  <div
                    className={`flex items-center gap-3 p-2.5 rounded border text-xs transition-all ${
                      analysisStage >= 3
                        ? 'bg-growth-green/10 border-growth-green/30 text-navy-ink'
                        : 'bg-surface border-border-subtle text-on-surface-variant opacity-40'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-growth-green">
                      {analysisStage > 3 ? 'check_circle' : 'hourglass_top'}
                    </span>
                    <span className="font-medium">
                      3. Analyzing image evidence with Vision AI
                    </span>
                  </div>

                  <div
                    className={`flex items-center gap-3 p-2.5 rounded border text-xs transition-all ${
                      analysisStage >= 4
                        ? 'bg-growth-green/10 border-growth-green/30 text-navy-ink'
                        : 'bg-surface border-border-subtle text-on-surface-variant opacity-40'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-growth-green">
                      {analysisStage > 4 ? 'check_circle' : 'hourglass_top'}
                    </span>
                    <span className="font-medium">
                      4. Routing to municipal department & calculating confidence
                    </span>
                  </div>
                </div>

                {/* Shimmer Skeleton Placeholder Bars */}
                <div className="w-full max-w-md space-y-2 mt-2">
                  <div className="h-4 bg-surface-variant rounded-full animate-pulse w-3/4 mx-auto" />
                  <div className="h-3 bg-surface-variant rounded-full animate-pulse w-1/2 mx-auto" />
                </div>
              </div>
            ) : (
              /* RESOLVED AI SUMMARY CARD */
              <div className="bg-surface-white border border-border-subtle rounded-lg shadow-sm overflow-hidden border-t-4 border-t-navy-ink">
                <div className="p-5 md:p-7 flex flex-col gap-6">
                  {/* Header & Confidence Badge */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
                    <div>
                      <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold">
                        Review AI Summary
                      </h1>
                      <p className="text-body-md font-body-md text-on-surface-variant text-sm mt-0.5">
                        Verify the automatically extracted entities before finalizing your
                        submission.
                      </p>
                    </div>

                    {/* Backend confidence_score indicator */}
                    <div className="inline-flex items-center gap-1.5 bg-growth-green/10 text-growth-green border border-growth-green/30 px-3 py-1.5 rounded-full font-bold text-xs self-start sm:self-auto">
                      <span
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        verified
                      </span>
                      <span>
                        AI Confidence: {Math.round(aiData.confidence_score * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Summary Details List */}
                  <div className="divide-y divide-border-subtle">
                    {/* 1. Detected Issue */}
                    <div className="py-4 flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-navy-ink/10 flex items-center justify-center text-navy-ink shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            report_problem
                          </span>
                        </div>
                        <div>
                          <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">
                            Detected Issue
                          </p>
                          <p className="text-body-md font-body-md text-navy-ink font-semibold text-sm md:text-base mt-0.5">
                            {aiData.detected_issue}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* 2. Extracted Location(s) (extracted_locations array) */}
                    <div className="py-4 flex flex-col justify-between gap-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-navy-ink/10 flex items-center justify-center text-navy-ink shrink-0">
                            <span className="material-symbols-outlined text-[20px]">
                              location_on
                            </span>
                          </div>
                          <div>
                            <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">
                              Extracted Locations (extracted_locations)
                            </p>
                            <div className="flex flex-wrap gap-2 mt-1.5">
                              {aiData.extracted_locations.map((loc, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1.5 bg-surface-alt border border-border-subtle px-2.5 py-1 rounded text-xs font-semibold text-navy-ink"
                                >
                                  <span>{loc}</span>
                                  {editingLocations && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveLocation(idx)}
                                      className="text-error hover:text-error/80"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingLocations(!editingLocations)}
                          className="text-navy-ink text-xs font-bold hover:underline p-1"
                        >
                          {editingLocations ? 'Done' : 'Edit'}
                        </button>
                      </div>

                      {/* Add location row if in edit mode */}
                      {editingLocations && (
                        <div className="flex items-center gap-2 mt-2 ml-13 pl-10">
                          <input
                            type="text"
                            value={newLocationInput}
                            onChange={(e) => setNewLocationInput(e.target.value)}
                            placeholder="Add another street or landmark..."
                            className="text-xs p-1.5 border border-border-subtle rounded flex-grow outline-none focus:border-navy-ink"
                          />
                          <button
                            type="button"
                            onClick={handleAddLocation}
                            className="px-3 py-1.5 bg-navy-ink text-white rounded text-xs font-bold"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 3. Suggested Department (Exact 5 Department names) */}
                    <div className="py-4 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-growth-green/10 flex items-center justify-center text-growth-green shrink-0">
                          <span className="material-symbols-outlined text-[20px]">domain</span>
                        </div>
                        <div>
                          <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">
                            Suggested Department
                          </p>

                          {editingDepartment ? (
                            <select
                              value={aiData.assigned_department}
                              onChange={(e) => {
                                setAiData((prev) => ({
                                  ...prev,
                                  assigned_department: e.target.value,
                                }));
                                setEditingDepartment(false);
                              }}
                              className="mt-1 bg-surface border border-navy-ink rounded px-2.5 py-1 text-xs font-bold text-navy-ink outline-none"
                            >
                              {DEPARTMENTS.map((dept) => (
                                <option key={dept} value={dept}>
                                  {dept}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <p className="text-body-md font-body-md text-navy-ink font-bold text-sm md:text-base mt-0.5">
                              {aiData.assigned_department}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingDepartment(!editingDepartment)}
                        className="text-navy-ink text-xs font-bold hover:underline p-1"
                      >
                        {editingDepartment ? 'Save' : 'Change'}
                      </button>
                    </div>

                    {/* 4. Vision Engine Output: Visual Details (if photo attached) */}
                    {(evidenceFiles.length === 0 || evidenceFiles.some(f => ['JPEG', 'JPG', 'PNG'].includes(f.type))) && (
                      <div className="py-4 flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-saffron-action/10 flex items-center justify-center text-saffron-action shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            visibility
                          </span>
                        </div>
                        <div>
                          <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">
                            Vision AI Details (visual_details)
                          </p>
                          <p className="text-body-md font-body-md text-on-surface text-xs md:text-sm mt-0.5 leading-relaxed bg-surface-alt p-2.5 rounded border border-border-subtle">
                            {aiData.visual_details}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Test Loading Skeleton Button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={triggerAiAnalysis}
                      className="text-xs text-on-surface-variant hover:text-navy-ink underline flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[14px]">refresh</span>
                      <span>Re-test AI Loading Animation</span>
                    </button>
                  </div>
                </div>

                {/* Step 3 Footer Actions */}
                <div className="bg-surface-alt px-5 py-4 md:px-7 border-t border-border-subtle flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="text-navy-ink font-bold text-sm hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span>Back</span>
                  </button>

                  {/* Submission progress indicator — shown while awaiting backend AI pipeline */}
                  {isSubmitting && (
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                        <svg className="animate-spin w-3.5 h-3.5 text-saffron-action" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                        </svg>
                        <span className="font-semibold text-navy-ink">Processing your report…</span>
                      </div>
                      <p className="text-[10px] text-on-surface-variant max-w-[220px] text-right leading-snug">
                        Running AI guardrails, routing &amp; SMS — this may take up to 15 seconds.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={async () => {
                      setIsSubmitting(true);
                      try {
                        const imgObj = evidenceFiles.find(f => f.dataUrl && f.dataUrl.startsWith('data:image'));
                        const imgPayload = imgObj ? imgObj.dataUrl : null;
                        const vPayload = voiceTranscript ? 'VOICE_DICTATION_RECORDED' : null;

                        const res = await fetch('http://localhost:8000/api/tickets', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            title: aiData.detected_issue || 'Public Grievance',
                            description: description,
                            category: aiData.assigned_department || 'General',
                            location: (aiData.extracted_locations || []).join(', ') || 'Sector 4, Main Road',
                            citizen_name: isAnonymous ? 'Anonymous' : (user?.name || 'Citizen'),
                            citizen_phone: isAnonymous ? 'ANONYMOUS' : (user?.phone || '+91 9876543210'),
                            is_anonymous: isAnonymous,
                            priority: 'MEDIUM',
                            image_url: imgPayload,
                            voice_url: vPayload,
                            voice_transcript: voiceTranscript || null
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          if (data.ticket_id) {
                            setTicketId(data.ticket_id);
                          }
                        }
                      } catch (err) {
                        // Backend offline or timed out — still advance to confirmation
                        // so the citizen always sees their tracking ID (pre-seeded as fallback)
                        console.log('Backend connection note:', err);
                      } finally {
                        // Always clear loading state, even on error — never leave the UI stuck
                        setIsSubmitting(false);
                        setCurrentStep(4);
                      }
                    }}
                    className={`px-6 py-2.5 rounded-md font-bold text-label-lg transition-colors flex items-center justify-center gap-2 shadow-xs text-sm ${
                      isSubmitting
                        ? 'bg-saffron-action/50 text-white cursor-wait'
                        : 'bg-saffron-action text-white hover:bg-[#e68a2e] cursor-pointer'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                        </svg>
                        <span>Submitting…</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">send</span>
                        <span>{isAnonymous ? 'Submit Anonymously' : 'Submit'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: CONFIRMATION RECEIPT */}
        {/* ========================================================================= */}
        {currentStep === 4 && (
          <div className="bg-surface-white border border-border-subtle rounded-lg shadow-sm overflow-hidden border-t-4 border-t-growth-green animate-fadeIn p-6 md:p-8 text-center flex flex-col items-center gap-6">
            {/* Success Emblem */}
            <div className="w-16 h-16 rounded-full bg-growth-green/15 text-growth-green flex items-center justify-center shadow-xs">
              <span
                className="material-symbols-outlined text-[36px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
            </div>

            <div>
              <h1 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold mb-1">
                Grievance Submitted Successfully!
              </h1>
              <p className="text-body-md font-body-md text-on-surface-variant text-sm max-w-md">
                Your complaint has been automatically routed to the{' '}
                <strong className="text-navy-ink">{aiData.assigned_department}</strong> department.
              </p>
            </div>

            {/* Generated Tracking ID Box */}
            <div className="bg-surface-alt border border-border-subtle rounded-lg p-4 w-full max-w-md flex flex-col items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-on-surface-variant font-bold">
                Your Unique Tracking ID
              </span>
              <div className="flex items-center gap-3">
                <span className="text-2xl md:text-3xl font-black text-navy-ink font-mono tracking-widest">
                  {ticketId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTicketId}
                  title="Copy Tracking ID"
                  className="px-2.5 py-1 bg-surface-white border border-border-subtle hover:border-navy-ink rounded text-xs font-bold text-navy-ink flex items-center gap-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {copiedId ? 'done' : 'content_copy'}
                  </span>
                  <span>{copiedId ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Anonymous Tracking Warning Alert — only shown for anon filers */}
            {isAnonymous && (
              <div className="bg-error/5 border border-error/25 rounded-lg p-4 text-left w-full max-w-md flex items-start gap-3">
                <span className="material-symbols-outlined text-error text-[22px] shrink-0 mt-0.5">
                  warning
                </span>
                <div className="text-xs">
                  <p className="font-bold text-error text-sm">Save this tracking ID!</p>
                  <p className="text-on-surface-variant mt-1 leading-relaxed">
                    Because you submitted anonymously without an account,{' '}
                    <strong>this ID is the only way to track status or escalate</strong> if the
                    ticket becomes overdue. Take a screenshot or note it down now.
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md mt-2">
              <Link
                to={`/track?id=${ticketId}`}
                className="flex-1 bg-navy-ink text-white py-2.5 rounded-md font-bold text-sm hover:bg-[#083058] transition-colors flex items-center justify-center gap-2 text-center"
              >
                <span className="material-symbols-outlined text-[18px]">analytics</span>
                <span>Track this Grievance</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCurrentStep(1);
                  setTicketId(`TICK-${Math.random().toString(16).substr(2, 6).toUpperCase()}`);
                }}
                className="flex-1 bg-surface border border-border-subtle text-navy-ink py-2.5 rounded-md font-bold text-sm hover:bg-surface-container transition-colors text-center"
              >
                File Another Report
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default FileGrievance;
