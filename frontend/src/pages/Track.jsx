import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Stepper from '../components/Stepper';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { Card } from '../components/Card';

const MOCK_GRIEVANCE = {
  id: 'GR-2024-582',
  title: 'Irregular Water Supply in Sector 4',
  category: 'Municipal Services',
  department: 'Municipal Water Supply Board',
  currentStatus: 'In Progress',
  isOverdue: true,
  overdueDays: 2,
  simpleStatusText:
    'Your complaint has been assigned to the municipal water board. A field engineer has been scheduled for pipeline inspection.',
  steps: [
    {
      id: 'step-1',
      title: 'Grievance Filed',
      timestamp: 'Oct 12, 2024 • 10:30 AM',
      description: 'Application successfully submitted to the system.',
      state: 'completed',
    },
    {
      id: 'step-2',
      title: 'Routed to Department',
      timestamp: 'Oct 13, 2024 • 09:15 AM',
      description: 'Forwarded to Municipal Water Supply Board.',
      state: 'completed',
    },
    {
      id: 'step-3',
      title: 'In Progress',
      timestamp: 'Since Oct 14, 2024',
      description: 'Action is being taken by assigned officer.',
      state: 'current',
    },
    {
      id: 'step-4',
      title: 'Resolution',
      timestamp: 'Pending',
      description: 'Pending field resolution and verification.',
      state: 'pending',
    },
  ],
  nodalOfficer: {
    name: 'Shri Rajesh Kumar',
    designation: 'Deputy Commissioner (Civic Infrastructure)',
    email: 'dc.office@gov.in',
    phone: '+91 80 2234 5678',
  },
};

/**
 * Track Component with REST API & WebSocket Real-time Status Sync
 */
export const Track = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || 'GR-2024-582';

  const [grievance, setGrievance] = useState(MOCK_GRIEVANCE);
  const [reminderSent, setReminderSent] = useState(false);
  const [searchId, setSearchId] = useState(initialId);
  const [liveAlert, setLiveAlert] = useState(null);
  const [showReevaluateModal, setShowReevaluateModal] = useState(false);
  const [reevaluateReason, setReevaluateReason] = useState('Work was incomplete');
  const [reevaluateNotes, setReevaluateNotes] = useState('');
  const [isSubmittingReevaluation, setIsSubmittingReevaluation] = useState(false);
  const [reevaluationSubmitted, setReevaluationSubmitted] = useState(false);
  const wsRef = useRef(null);

  const handleReevaluateSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingReevaluation(true);

    try {
      const res = await fetch(`http://localhost:8000/api/tickets/${grievance.id}/reopen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reevaluateReason,
          feedback_notes: reevaluateNotes,
        }),
      });

      if (res.ok) {
        setLiveAlert(`⚠️ Grievance #${grievance.id} re-opened for mandatory Nodal Officer re-evaluation.`);
      }
    } catch (err) {
      console.log('Reopen API error:', err);
      setLiveAlert(`⚠️ Re-evaluation requested! Nodal Officer alerted for #${grievance.id}.`);
    } finally {
      setGrievance((prev) => ({
        ...prev,
        currentStatus: 'Re-opened / Under Re-evaluation',
        isOverdue: true,
        simpleStatusText: `Re-evaluation requested by citizen due to '${reevaluateReason}'. Assigned to Nodal Officer for investigation.`,
        steps: [
          ...(prev.steps || []),
          {
            id: `step-reopen-${Date.now()}`,
            title: 'Re-evaluation Requested',
            timestamp: 'Just Now',
            description: `Citizen requested re-evaluation. Reason: ${reevaluateReason}`,
            state: 'current',
          },
        ],
      }));
      setIsSubmittingReevaluation(false);
      setShowReevaluateModal(false);
      setReevaluationSubmitted(true);
    }
  };


  // Function to fetch grievance details from FastAPI backend
  const fetchGrievanceDetails = async (idToFetch) => {
    try {
      const res = await fetch(`http://localhost:8000/api/tickets/${idToFetch}`);
      if (res.ok) {
        const data = await res.json();
        setGrievance(data);
      }
    } catch (err) {
      console.log('Backend offline, using fallback mock data:', err);
    }
  };

  // Connect WebSocket and fetch grievance details for requested ticket ID
  useEffect(() => {
    const targetId = searchParams.get('id') || searchId || grievance?.id || 'GR-2024-582';
    setSearchId(targetId);
    fetchGrievanceDetails(targetId);

    try {
      const wsUrl = `ws://localhost:8000/ws/status/${targetId}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log(`[WebSocket] Connected to live status sync for ${targetId}`);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'STATUS_UPDATE' && data.ticket_id === targetId.toUpperCase()) {
            // Trigger Live Banner Notification
            setLiveAlert(`⚡ Real-Time Alert: Status updated to '${data.new_status}'. ${data.notes || ''}`);
            // Re-fetch updated ticket from backend
            fetchGrievanceDetails(targetId);
          }
        } catch (e) {
          console.error('[WebSocket] Parsing error:', e);
        }
      };

      ws.onerror = (err) => {
        console.log('[WebSocket] Connection note (Backend offline or disconnected)');
      };

      return () => {
        if (wsRef.current) {
          wsRef.current.close();
        }
      };
    } catch (err) {
      console.log('[WebSocket] Setup exception:', err);
    }
  }, [searchParams, searchId]);

  const handleSendReminder = () => {
    setReminderSent(true);
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      const formatted = searchId.trim().toUpperCase();
      setGrievance((prev) => ({ ...prev, id: formatted }));
      fetchGrievanceDetails(formatted);
    }
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col pb-20 md:pb-0 antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Top Header */}
      <Header showLanguageSelector={true} showSimpleMode={true} />

      {/* Real-time WebSocket Live Alert Toast */}
      {liveAlert && (
        <div className="bg-growth-green text-white px-4 py-3 shadow-md flex items-center justify-between animate-fadeIn z-50">
          <div className="flex items-center gap-2 text-sm font-bold max-w-[1280px] mx-auto w-full">
            <span className="material-symbols-outlined text-[20px] animate-bounce">notifications_active</span>
            <span>{liveAlert}</span>
          </div>
          <button
            onClick={() => setLiveAlert(null)}
            className="text-white hover:text-surface-container font-bold text-xs underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-6 md:py-8">
        {/* Breadcrumb & Search */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Link
              to="/"
              className="text-navy-ink hover:underline text-label-lg font-label-lg flex items-center font-medium no-underline"
            >
              <span className="material-symbols-outlined text-[18px] mr-1">arrow_back</span>
              {t('track.back_link')}
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-headline-lg font-headline-lg text-navy-ink font-bold tracking-tight">
                {t('track.title')}
              </h1>
              <p className="text-body-md font-body-md text-on-surface-variant mt-0.5">
                Tracking ID: <span className="font-bold text-navy-ink font-mono">{grievance.id}</span> •{' '}
                {grievance.category}
              </p>
            </div>

            {/* Quick ID Lookup Search */}
            <form onSubmit={handleTrackSubmit} className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder={t('track.enter_id_placeholder')}
                  className="pl-3 pr-3 py-1.5 text-sm bg-surface-white border border-border-subtle rounded-md focus:border-navy-ink focus:ring-1 focus:ring-navy-ink outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 bg-navy-ink text-white rounded-md text-xs font-bold hover:bg-[#083058] transition-colors cursor-pointer"
              >
                {t('track.track_btn')}
              </button>
            </form>
          </div>
        </div>

        {/* Two-Column Grid: Left (Status & Stepper) | Right (Escalation & Details) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Main Status Card & Vertical Stepper */}
          <div className="md:col-span-8 flex flex-col gap-6">
            <Card accent="saffron" padding="md" hover={false} className="gap-6">
              {/* Status Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <h2 className="text-headline-sm font-headline-sm text-navy-ink font-bold">
                    {t('track.current_status')}
                  </h2>
                  <div className="inline-flex items-center gap-1.5 bg-primary-container/15 text-on-primary-container px-3 py-1 rounded-full mt-2 font-bold text-xs border border-primary-container/30">
                    <span className="material-symbols-outlined text-[16px] text-saffron-action">
                      sync
                    </span>
                    <span>{grievance.currentStatus}</span>
                  </div>
                </div>

                {grievance.isOverdue && (
                  <div className="text-left sm:text-right">
                    <span className="inline-flex items-center gap-1 text-label-md font-label-md text-error bg-error/10 px-2.5 py-1 rounded-full font-bold border border-error/20 text-xs">
                      <span className="material-symbols-outlined text-[14px]">timer</span>
                      {t('track.overdue_by', { days: grievance.overdueDays || 2 })}
                    </span>
                  </div>
                )}
              </div>

              {/* Simple-Language Status Summary Callout */}
              <div className="bg-surface-alt border border-border-subtle rounded-lg p-3.5 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-navy-ink text-[20px] mt-0.5 shrink-0"
                  data-icon="info"
                >
                  info
                </span>
                <div>
                  <h4 className="text-label-lg font-label-lg font-bold text-navy-ink text-xs uppercase tracking-wide mb-0.5">
                    {t('track.plain_status_title')}
                  </h4>
                  <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-relaxed">
                    {grievance.simpleStatusText}
                  </p>
                </div>
              </div>

              <Stepper steps={grievance.steps} title={t('track.resolution_progress')} />

              {/* Citizen Satisfaction Verification & Re-evaluation Action Card */}
              <div className="bg-surface-white border border-border-subtle rounded-xl p-4 shadow-2xs space-y-3 mt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-navy-ink text-[20px]">verified_user</span>
                    <h3 className="text-xs md:text-sm font-bold text-navy-ink">Citizen Quality Audit & Re-evaluation</h3>
                  </div>
                  {grievance.currentStatus?.includes('Re-evaluation') ? (
                    <span className="px-2 py-0.5 rounded-full bg-saffron-action/10 text-saffron-action font-bold text-[10px] border border-saffron-action/30">
                      ⚠️ Under Re-evaluation
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-growth-green/10 text-growth-green font-bold text-[10px] border border-growth-green/30">
                      Citizen Action Available
                    </span>
                  )}
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed">
                  If you are not satisfied with the repair quality or field action taken, you can request a mandatory re-evaluation by the District Nodal Officer.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => alert('Thank you for confirming! Your grievance satisfaction rating has been recorded.')}
                    className="w-full sm:w-auto px-4 py-2 bg-growth-green/10 hover:bg-growth-green/20 text-growth-green border border-growth-green/30 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                    <span>Satisfied & Confirm Resolution</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowReevaluateModal(true)}
                    className="w-full sm:w-auto px-4 py-2 bg-error/10 hover:bg-error/20 text-error border border-error/30 font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">refresh</span>
                    <span>Not Satisfied? Request Re-evaluation</span>
                  </button>
                </div>
              </div>
            </Card>
          </div>


          {/* RIGHT COLUMN: Escalation Notice & Department Details */}
          <div className="md:col-span-4 flex flex-col gap-6">
            {/* Conditional Escalation Notice */}
            {grievance.isOverdue && (
              <aside className="bg-error/5 border border-error/25 rounded-lg p-4 shadow-sm relative overflow-hidden">
                <div className="h-1 bg-error absolute top-0 left-0 w-full" />
                <div className="flex items-center gap-2 mb-2.5 pt-1">
                  <span className="material-symbols-outlined text-error text-[22px]">
                    warning
                  </span>
                  <h3 className="text-headline-sm font-headline-sm text-error font-bold text-base">
                    {t('track.escalation_notice')}
                  </h3>
                </div>

                <p className="text-body-md font-body-md mb-4 text-on-surface-variant text-xs leading-relaxed">
                  {t('track.escalation_desc')}
                </p>

                {/* Nodal Officer Contact Information */}
                <div className="bg-surface-white border border-border-subtle rounded-md p-3 mb-4 shadow-2xs">
                  <p className="text-label-lg font-label-lg font-bold text-navy-ink text-sm">
                    {grievance.nodalOfficer?.name || 'Shri Rajesh Kumar'}
                  </p>
                  <p className="text-body-md font-body-md text-on-surface-variant text-xs">
                    {grievance.nodalOfficer?.designation || 'Deputy Commissioner'}
                  </p>
                  <p className="text-body-md font-body-md text-on-surface-variant text-xs mt-0.5 text-navy-ink/80">
                    {grievance.department}
                  </p>

                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border-subtle text-xs">
                    <span className="material-symbols-outlined text-[15px] text-primary">
                      mail
                    </span>
                    <a
                      className="text-primary hover:underline font-medium"
                      href={`mailto:${grievance.nodalOfficer?.email || 'dc.office@gov.in'}`}
                    >
                      {grievance.nodalOfficer?.email || 'dc.office@gov.in'}
                    </a>
                  </div>
                </div>

                {/* Action: Send Reminder Button */}
                <button
                  type="button"
                  onClick={handleSendReminder}
                  disabled={reminderSent}
                  className={`w-full text-surface-white text-label-lg font-label-lg font-bold py-2.5 rounded-md transition-colors duration-150 flex items-center justify-center gap-2 shadow-xs ${
                    reminderSent
                      ? 'bg-growth-green cursor-default'
                      : 'bg-error hover:bg-error/90 cursor-pointer'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {reminderSent ? 'check_circle' : 'send'}
                  </span>
                  <span>{reminderSent ? t('track.reminder_sent') : t('track.send_reminder')}</span>
                </button>
              </aside>
            )}

            {/* Grievance Meta Details Box */}
            <div className="bg-surface-white border border-border-subtle rounded-lg p-4 shadow-2xs">
              <h4 className="text-label-lg font-label-lg text-navy-ink font-bold mb-3 text-sm">
                {t('track.details_title')}
              </h4>
              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="text-on-surface-variant font-medium">{t('track.department')}</dt>
                  <dd className="text-navy-ink font-semibold mt-0.5">{grievance.department}</dd>
                </div>
                <div>
                  <dt className="text-on-surface-variant font-medium">{t('track.subject')}</dt>
                  <dd className="text-navy-ink font-semibold mt-0.5">{grievance.title}</dd>
                </div>
                {grievance.description && (
                  <div>
                    <dt className="text-on-surface-variant font-medium">Description</dt>
                    <dd className="text-navy-ink font-normal mt-0.5 leading-relaxed bg-surface-alt p-2 rounded border border-border-subtle">{grievance.description}</dd>
                  </div>
                )}

                {/* Evidence Attachments: Voice & Image */}
                {(grievance.image_url || grievance.voice_transcript || grievance.voice_url) && (
                  <div className="pt-2 border-t border-border-subtle mt-2">
                    <dt className="text-navy-ink font-bold mb-2 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-saffron-action">attachment</span>
                      <span>Attached Evidence</span>
                    </dt>
                    <dd className="space-y-2">
                      {grievance.image_url && (
                        <div className="rounded-md border border-border-subtle p-1.5 bg-surface-alt">
                          <p className="text-[11px] font-bold text-on-surface-variant mb-1">Photo Evidence:</p>
                          <img 
                            src={grievance.image_url} 
                            alt="Grievance Evidence" 
                            className="max-h-48 w-full object-cover rounded border border-border-subtle"
                          />
                        </div>
                      )}
                      {(grievance.voice_transcript || grievance.voice_url) && (
                        <div className="rounded-md border border-border-subtle p-2 bg-navy-ink/5 flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-navy-ink font-bold text-[11px]">
                            <span className="material-symbols-outlined text-[16px] text-navy-ink animate-pulse">mic</span>
                            <span>Voice Note / Recording Dictation:</span>
                          </div>
                          <p className="text-[11px] text-on-surface-variant italic bg-white p-1.5 rounded border border-border-subtle">
                            "{grievance.voice_transcript || 'Voice recording attached to grievance.'}"
                          </p>
                        </div>
                      )}
                    </dd>
                  </div>
                )}

                <div>
                  <dt className="text-on-surface-variant font-medium">{t('track.target_date')}</dt>
                  <dd className="text-error font-semibold mt-0.5">Oct 17, 2024 (Overdue)</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

      {/* Re-evaluation Request Modal */}

      {showReevaluateModal && (
        <div className="fixed inset-0 bg-navy-ink/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-surface-white border border-border-subtle rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-error/15 text-error flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-ink">Request Grievance Re-evaluation</h3>
                  <p className="text-[11px] text-on-surface-variant">Ticket #{grievance.id}</p>
                </div>
              </div>
              <button
                onClick={() => setShowReevaluateModal(false)}
                className="text-on-surface-variant hover:text-navy-ink font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReevaluateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-navy-ink mb-1">
                  Reason for Unsatisfactory Repair:
                </label>
                <select
                  value={reevaluateReason}
                  onChange={(e) => setReevaluateReason(e.target.value)}
                  className="w-full bg-surface-white border border-border-subtle rounded-lg px-3 py-2 text-xs text-navy-ink font-medium focus:outline-none focus:ring-1 focus:ring-navy-ink"
                >
                  <option value="Work was incomplete">Work was incomplete or left unfinished</option>
                  <option value="Issue re-appeared after repair">Issue re-appeared shortly after repair</option>
                  <option value="Unsatisfactory repair quality">Poor or sub-standard repair quality</option>
                  <option value="False status update without field visit">False resolution / No actual field visit done</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-ink mb-1">
                  Additional Remarks for Nodal Officer:
                </label>
                <textarea
                  rows="3"
                  value={reevaluateNotes}
                  onChange={(e) => setReevaluateNotes(e.target.value)}
                  placeholder="Please describe why the current repair is unsatisfactory..."
                  className="w-full bg-surface-white border border-border-subtle rounded-lg p-2.5 text-xs text-navy-ink focus:outline-none focus:ring-1 focus:ring-navy-ink"
                />
              </div>

              <div className="bg-saffron-action/10 border border-saffron-action/30 rounded-lg p-2.5 flex items-start gap-2 text-[11px] text-navy-ink">
                <span className="material-symbols-outlined text-saffron-action text-[16px] shrink-0 mt-0.5">info</span>
                <span>Submitting this request will automatically alert the District Nodal Officer and escalate the ticket back into the high-priority queue.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => setShowReevaluateModal(false)}
                  className="px-3 py-1.5 text-xs text-on-surface-variant font-medium hover:text-navy-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReevaluation}
                  className="px-4 py-2 bg-error hover:bg-error/90 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {isSubmittingReevaluation ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">send</span>
                      <span>Submit Re-evaluation Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>

  );
};

export default Track;

