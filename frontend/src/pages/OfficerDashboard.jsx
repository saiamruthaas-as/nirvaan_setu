import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { Card } from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS } from './FileGrievance';

const INITIAL_TICKETS = [
  {
    id: 'GR-2024-582',
    ticket_id: 'GR-2024-582',
    title: 'Irregular Water Supply in Sector 4',
    description: 'Water supply has been interrupted for 3 days in Sector 4, Block B.',
    department: 'Municipal Water Supply Board',
    assigned_department: 'Municipal Water Supply Board',
    confidence_score: 0.94,
    extracted_locations: ['Sector 4', 'Block B'],
    submitted_date: 'Oct 12, 2024 • 10:30 AM',
    created_at: 'Oct 12, 2024 • 10:30 AM',
    currentStatus: 'In Progress',
    status: 'In Progress',
    citizen_phone: '+91 9876543210',
    isOverdue: true,
    overdueDays: 2,
  },
  {
    id: 'NS-2026-10294',
    ticket_id: 'NS-2026-10294',
    title: 'Dangerous Deep Pothole near Main Market Road',
    description: 'Deep pothole causing accidents during night hours near Central Market crossing.',
    department: 'Public Works Department (PWD)',
    assigned_department: 'Public Works Department (PWD)',
    confidence_score: 0.89,
    extracted_locations: ['Main Market Road', 'Crossing 4'],
    submitted_date: 'Today • 08:45 AM',
    created_at: 'Today • 08:45 AM',
    currentStatus: 'Submitted',
    status: 'Submitted',
    citizen_phone: '+91 9123456789',
    isOverdue: false,
    overdueDays: 0,
  },
];

const STATUS_OPTIONS = ['Submitted', 'In Review', 'In Progress', 'Action Taken', 'Resolved', 'Rejected'];

/**
 * OfficerDashboard Component with RBAC & Offline SMS Dispatch Confirmation
 */
export const OfficerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isOfficer = user && user.role === 'officer';

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [activeFilter, setActiveFilter] = useState('all');
  const [reassigningId, setReassigningId] = useState(null);
  const [selectedDept, setSelectedDept] = useState({});
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [officerNote, setOfficerNote] = useState('');
  const [smsToast, setSmsToast] = useState(null);

  // Fetch real tickets from FastAPI backend
  const fetchTickets = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/tickets');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setTickets(data);
        }
      }
    } catch (err) {
      console.log('Backend offline, using fallback mock tickets:', err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Compute counts
  const inQueueCount = tickets.filter((t) => (t.currentStatus || t.status) === 'Submitted').length;
  const inProgressCount = tickets.filter((t) => (t.currentStatus || t.status) === 'In Progress').length;
  const overdueCount = tickets.filter((t) => t.isOverdue || t.is_overdue).length;

  // Filtered tickets
  const filteredTickets = tickets.filter((ticket) => {
    const s = ticket.currentStatus || ticket.status;
    if (activeFilter === 'all') return true;
    if (activeFilter === 'in_queue') return s === 'Submitted';
    if (activeFilter === 'in_progress') return s === 'In Progress';
    if (activeFilter === 'overdue') return ticket.isOverdue || ticket.is_overdue;
    return true;
  });

  // Handle Nodal Officer Status Change via Backend API
  const handleUpdateStatus = async (ticketId, newStatus) => {
    try {
      const res = await fetch(`http://localhost:8000/api/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          new_status: newStatus,
          notes: officerNote || `Status updated to ${newStatus} by Nodal Officer`,
          updated_by: 'Shri Rajesh Kumar (Deputy Commissioner)',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Show SMS Dispatch Confirmation Toast
        setSmsToast({
          ticketId,
          newStatus,
          recipient: data.sms_details?.recipient || '+91 9876543210',
          message: data.sms_details?.message || `Status updated to ${newStatus}`,
        });

        // Update local state
        setTickets((prev) =>
          prev.map((t) => ((t.id || t.ticket_id) === ticketId ? { ...t, currentStatus: newStatus, status: newStatus } : t))
        );
        setUpdatingStatusId(null);
        setOfficerNote('');
      } else {
        alert('Failed to update status on backend.');
      }
    } catch (err) {
      console.log('Error updating status:', err);
      // Fallback local update
      setTickets((prev) =>
        prev.map((t) => ((t.id || t.ticket_id) === ticketId ? { ...t, currentStatus: newStatus, status: newStatus } : t))
      );
      setSmsToast({
        ticketId,
        newStatus,
        recipient: '+91 9876543210',
        message: `Offline SMS simulated: Status changed to ${newStatus}`,
      });
      setUpdatingStatusId(null);
    }
  };

  const handleExportCSV = () => {
    try {
      // Trigger backend CSV download or fallback client CSV
      window.location.href = 'http://localhost:8000/api/officers/export';
    } catch (e) {
      // Client CSV fallback
      const headers = ['Ticket ID', 'Title', 'Department', 'Status', 'Submitted Date', 'Overdue'];
      const rows = tickets.map((t) => [
        t.id || t.ticket_id,
        `"${(t.title || '').replace(/"/g, '""')}"`,
        `"${t.department || t.assigned_department || ''}"`,
        t.currentStatus || t.status,
        t.submitted_date || t.created_at,
        t.isOverdue || t.is_overdue ? 'Yes' : 'No',
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `nirvaran_grievance_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handlePrintPDFReport = () => {
    window.print();
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col antialiased pb-20 md:pb-0">
      {/* Officer Top Bar */}
      <Header
        variant="officer"
        badge={t('officer.portal_title')}
        subtitle="Zone: Bengaluru Central"
        showLanguageSelector={true}
        showSimpleMode={false}
      />

      {/* SMS Dispatch Confirmation Banner */}
      {smsToast && (
        <div className="bg-navy-ink text-white px-4 py-3 shadow-lg flex items-center justify-between animate-fadeIn z-50">
          <div className="flex items-center gap-3 text-xs md:text-sm font-medium max-w-[1280px] mx-auto w-full">
            <span className="material-symbols-outlined text-saffron-action text-[22px]">sms</span>
            <div>
              <strong className="text-saffron-action">📱 Offline SMS Dispatched to {smsToast.recipient}:</strong>
              <span className="ml-1 opacity-90 font-mono text-xs">"{smsToast.message}"</span>
            </div>
          </div>
          <button
            onClick={() => setSmsToast(null)}
            className="text-white/80 hover:text-white font-bold text-xs underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Canvas */}
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-6 md:py-8">
        {/* Page Title & Action Bar */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-navy-ink font-bold">
              {t('officer.triage_queue')}
            </h2>
            <p className="text-body-md font-body-md text-on-surface-variant text-sm mt-1">
              {t('officer.triage_sub')}
            </p>
          </div>

          {/* Export & Report Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-surface-white hover:bg-surface-container border border-border-subtle text-navy-ink text-xs font-bold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Download CSV Spreadsheet"
            >
              <span className="material-symbols-outlined text-[18px] text-growth-green">
                download
              </span>
              <span>Export CSV</span>
            </button>

            <button
              onClick={handlePrintPDFReport}
              className="px-3.5 py-2 bg-navy-ink hover:bg-saffron-action text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Print Official Administrative PDF Summary"
            >
              <span className="material-symbols-outlined text-[18px] text-saffron-action">
                print
              </span>
              <span>Print Official PDF</span>
            </button>
          </div>
        </div>


        {/* RBAC Session Status Callout Banner */}
        {isOfficer ? (
          <div className="bg-surface-white border border-growth-green/40 rounded-lg p-3.5 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-2xs border-l-4 border-l-growth-green">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-growth-green/15 text-growth-green flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[20px]">badge</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant font-medium">Logged in as Authenticated Officer:</span>
                <h3 className="text-sm font-bold text-navy-ink">
                  {user.name || 'Officer'} • <span className="text-growth-green font-mono">{user.employeeId}</span>
                </h3>
                <p className="text-[11px] text-on-surface-variant">
                  {user.designation || 'Nodal Officer'} — {user.department || 'Department Administrator'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-growth-green/10 text-growth-green border border-growth-green/30 text-xs font-bold rounded-full">
              ✓ Privileged Status Action Mode Active
            </span>
          </div>
        ) : (
          <div className="bg-saffron-action/10 border border-saffron-action/40 rounded-lg p-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs border-l-4 border-l-saffron-action">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-saffron-action/20 text-saffron-action flex items-center justify-center font-bold shrink-0">
                <span className="material-symbols-outlined text-[22px]">lock</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-ink">
                  🔒 Restricted Access: Nodal Officer Authentication Required
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                  You are currently in Read-Only Mode. Only authenticated Nodal Officers with verified Employee IDs (e.g. <strong className="text-navy-ink font-mono">EMP-4091</strong>) can update grievance status or dispatch SMS notifications.
                </p>
              </div>
            </div>
            <Link
              to="/login"
              state={{ from: '/officer-dashboard' }}
              className="px-4 py-2 bg-navy-ink hover:bg-[#083058] text-white text-xs font-bold rounded-md transition-colors whitespace-nowrap shadow-xs no-underline shrink-0 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">key</span>
              <span>Log In as Officer</span>
            </Link>
          </div>
        )}

        {/* Bento Summary Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div
            onClick={() => setActiveFilter(activeFilter === 'in_queue' ? 'all' : 'in_queue')}
            className={`bg-surface-white border rounded-lg p-4 border-t-[4px] border-t-saffron-action cursor-pointer transition-all shadow-xs hover:shadow-md ${
              activeFilter === 'in_queue' ? 'ring-2 ring-saffron-action' : 'border-border-subtle'
            }`}
          >
            <div className="flex justify-between items-start">
              <span className="text-label-lg font-label-lg text-navy-ink font-bold text-sm">Submitted (In Queue)</span>
              <div className="w-8 h-8 rounded-full bg-saffron-action/10 flex items-center justify-center text-saffron-action">
                <span className="material-symbols-outlined text-[18px]">inbox</span>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-black text-navy-ink">{inQueueCount}</span>
              <span className="text-xs text-on-surface-variant ml-2 font-medium">Pending Review</span>
            </div>
          </div>

          <div
            onClick={() => setActiveFilter(activeFilter === 'in_progress' ? 'all' : 'in_progress')}
            className={`bg-surface-white border rounded-lg p-4 border-t-[4px] border-t-growth-green cursor-pointer transition-all shadow-xs hover:shadow-md ${
              activeFilter === 'in_progress' ? 'ring-2 ring-growth-green' : 'border-border-subtle'
            }`}
          >
            <div className="flex justify-between items-start">
              <span className="text-label-lg font-label-lg text-navy-ink font-bold text-sm">In Progress</span>
              <div className="w-8 h-8 rounded-full bg-growth-green/10 flex items-center justify-center text-growth-green">
                <span className="material-symbols-outlined text-[18px]">sync</span>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-black text-navy-ink">{inProgressCount}</span>
              <span className="text-xs text-on-surface-variant ml-2 font-medium">Action Underway</span>
            </div>
          </div>

          <div
            onClick={() => setActiveFilter(activeFilter === 'overdue' ? 'all' : 'overdue')}
            className={`bg-surface-white border rounded-lg p-4 border-t-[4px] border-t-error cursor-pointer transition-all shadow-xs hover:shadow-md col-span-2 md:col-span-1 ${
              activeFilter === 'overdue' ? 'ring-2 ring-error' : 'border-border-subtle'
            }`}
          >
            <div className="flex justify-between items-start">
              <span className="text-label-lg font-label-lg text-error font-bold text-sm">Overdue Grievances</span>
              <div className="w-8 h-8 rounded-full bg-error/10 flex items-center justify-center text-error">
                <span className="material-symbols-outlined text-[18px]">warning</span>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-black text-error">{overdueCount}</span>
              <span className="text-xs text-error/80 ml-2 font-medium">SLA Exceeded</span>
            </div>
          </div>
        </div>

        {/* Sticky Filter Bar */}
        <div className="sticky top-16 z-30 bg-background/95 backdrop-blur-sm py-3 mb-6 border-b border-border-subtle flex items-center justify-between gap-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: 'All Grievances', count: tickets.length },
              { id: 'in_queue', label: 'Submitted', count: inQueueCount },
              { id: 'in_progress', label: 'In Progress', count: inProgressCount },
              { id: 'overdue', label: 'Overdue', count: overdueCount },
            ].map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-navy-ink text-white shadow-xs'
                      : 'bg-surface-white border border-border-subtle text-on-surface-variant hover:border-navy-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-surface-container text-navy-ink'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ticket List Cards */}
        <div className="space-y-4">
          {filteredTickets.map((ticket) => {
            const ticketId = ticket.id || ticket.ticket_id;
            const currentStatus = ticket.currentStatus || ticket.status;
            const isUpdating = updatingStatusId === ticketId;

            return (
              <Card
                key={ticketId}
                accent={
                  ticket.isOverdue || ticket.is_overdue
                    ? 'saffron'
                    : currentStatus === 'Resolved'
                    ? 'green'
                    : 'navy'
                }
                padding="md"
                className="gap-4"
              >
                {/* Top Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-navy-ink">{ticketId}</span>
                    <span className="text-xs text-on-surface-variant">•</span>
                    <span className="text-xs text-on-surface-variant font-medium">
                      {ticket.created_at || ticket.submitted_date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-navy-ink/10 text-navy-ink border border-navy-ink/20">
                      <span>Status: {currentStatus}</span>
                    </span>
                  </div>
                </div>

                {/* Subject & Description */}
                <div>
                  <h4 className="font-bold text-navy-ink text-sm">{ticket.title || 'Grievance Description'}</h4>
                  <p className="text-body-md font-body-md text-on-surface-variant text-sm leading-relaxed mt-1">
                    {ticket.description}
                  </p>
                </div>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-[15px] text-saffron-action">location_on</span>
                  <span>{ticket.location || 'Sector 4, Main Road'}</span>
                </div>

                {/* Media Attachments: Voice & Image */}
                {(ticket.image_url || ticket.voice_transcript || ticket.voice_url) && (
                  <div className="flex flex-col sm:flex-row gap-3 p-3 bg-surface-alt rounded-lg border border-border-subtle my-1">
                    {ticket.image_url && (
                      <div className="shrink-0">
                        <span className="text-[11px] font-bold text-navy-ink block mb-1">Photo Evidence:</span>
                        <img 
                          src={ticket.image_url} 
                          alt="Grievance Evidence" 
                          className="h-24 w-36 object-cover rounded border border-border-subtle shadow-2xs"
                        />
                      </div>
                    )}
                    {(ticket.voice_transcript || ticket.voice_url) && (
                      <div className="flex-1 flex flex-col gap-1 justify-center">
                        <div className="flex items-center gap-1.5 text-navy-ink font-bold text-xs">
                          <span className="material-symbols-outlined text-[16px] text-saffron-action">mic</span>
                          <span>Voice Note / Recording Dictation:</span>
                        </div>
                        <p className="text-xs text-on-surface-variant italic bg-white p-2 rounded border border-border-subtle">
                          "{ticket.voice_transcript || 'Voice recording audio attached by citizen.'}"
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Nodal Officer Action Box: Update Status */}
                <div className="bg-surface-alt border border-border-subtle rounded-lg p-3.5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-ink uppercase tracking-wide">
                      ⚡ Nodal Officer Action Center
                    </span>
                    {isOfficer ? (
                      <button
                        onClick={() => setUpdatingStatusId(isUpdating ? null : ticketId)}
                        className="text-xs font-bold text-saffron-action hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[15px]">edit</span>
                        <span>{isUpdating ? 'Cancel Action' : 'Update Status & Trigger Offline SMS'}</span>
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        state={{ from: '/officer-dashboard' }}
                        className="text-xs font-bold text-navy-ink hover:underline flex items-center gap-1 no-underline"
                      >
                        <span className="material-symbols-outlined text-[15px] text-saffron-action">lock</span>
                        <span>Log in to Edit Status</span>
                      </Link>
                    )}
                  </div>

                  {/* Status Dropdown Form */}
                  {isUpdating && (
                    <div className="space-y-3 pt-2 border-t border-border-subtle animate-fadeIn">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-navy-ink block mb-1">Select New Status:</label>
                          <select
                            defaultValue={currentStatus}
                            id={`select-status-${ticketId}`}
                            className="w-full py-2 px-3 bg-surface-white border border-border-subtle rounded text-xs font-bold text-navy-ink outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-navy-ink block mb-1">Officer Remark / Log Note:</label>
                          <input
                            type="text"
                            value={officerNote}
                            onChange={(e) => setOfficerNote(e.target.value)}
                            placeholder="e.g. Field engineer dispatched for repair work"
                            className="w-full py-2 px-3 bg-surface-white border border-border-subtle rounded text-xs text-navy-ink outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const sel = document.getElementById(`select-status-${ticketId}`);
                            if (sel) handleUpdateStatus(ticketId, sel.value);
                          }}
                          className="px-4 py-2 bg-saffron-action text-white rounded text-xs font-bold hover:bg-[#e68a2e] transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[16px]">send</span>
                          <span>Update Status & Dispatch SMS</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default OfficerDashboard;

