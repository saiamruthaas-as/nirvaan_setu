import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Parses inline markdown styles like **bold**, *italic*, and tracking code pills.
 */
const parseInlineStyles = (text, onNavigate) => {
  if (!text) return null;

  const trackingRegex = /\b(GR-\d{4}-\d{3}|NS-\d{4}-\d{5}|TICK-[A-Z0-9]{6})\b/g;
  const parts = [];
  const boldRegex = /\*\*(.*?)\*\*/g;
  let match;

  const renderTextSegment = (segment, keyPrefix) => {
    const segParts = [];
    let segLastIdx = 0;
    let tMatch;
    const tRegex = new RegExp(trackingRegex);

    while ((tMatch = tRegex.exec(segment)) !== null) {
      if (tMatch.index > segLastIdx) {
        segParts.push(segment.substring(segLastIdx, tMatch.index));
      }
      const ticketId = tMatch[1];
      segParts.push(
        <button
          key={`${keyPrefix}-ticket-${tMatch.index}`}
          onClick={() => onNavigate && onNavigate(`/track?id=${ticketId}`)}
          className="inline-flex items-center gap-1 px-2 py-0.5 mx-1 rounded bg-navy-ink/10 dark:bg-white/10 hover:bg-saffron-action hover:text-white text-navy-ink font-mono text-[11px] font-bold border border-navy-ink/20 transition-all cursor-pointer shadow-2xs group"
          title={`Click to track ticket ${ticketId}`}
        >
          <span className="material-symbols-outlined text-[13px] group-hover:rotate-12 transition-transform">
            confirmation_number
          </span>
          {ticketId}
          <span className="material-symbols-outlined text-[11px]">arrow_forward</span>
        </button>
      );
      segLastIdx = tRegex.lastIndex;
    }

    if (segLastIdx < segment.length) {
      segParts.push(segment.substring(segLastIdx));
    }
    return segParts;
  };

  let boldLastIdx = 0;
  let bIndex = 0;

  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > boldLastIdx) {
      parts.push(...renderTextSegment(text.substring(boldLastIdx, match.index), `txt-${boldLastIdx}`));
    }
    parts.push(
      <strong key={`bold-${bIndex++}`} className="font-semibold" style={{ color: '#0B2D5E' }}>
        {renderTextSegment(match[1], `bld-${match.index}`)}
      </strong>
    );
    boldLastIdx = boldRegex.lastIndex;
  }

  if (boldLastIdx < text.length) {
    parts.push(...renderTextSegment(text.substring(boldLastIdx), `txt-${boldLastIdx}`));
  }

  return parts;
};

/**
 * FormattedMessage Component
 *
 * Converts raw markdown/text into structured HTML with headings, bullet points,
 * numbered steps, interactive ticket cards, and key-value highlights.
 */
export const FormattedMessage = ({ text, isUser }) => {
  const navigate = useNavigate();

  if (!text) return null;

  // Handle User messages cleanly
  if (isUser) {
    return <p className="whitespace-pre-wrap leading-relaxed">{text}</p>;
  }

  // Scoped selection style — injected once per assistant message so highlighted
  // text stays dark-navy on pale-blue instead of becoming white.
  const selectionStyle = `
    .ai-response-content *::selection {
      background-color: #DBEAFE;
      color: #0B2D5E;
    }
    .ai-response-content ::selection {
      background-color: #DBEAFE;
      color: #0B2D5E;
    }
  `;

  // Check if response contains Live Database Record
  const isTicketRecord = text.includes('[LIVE DATABASE RECORD FOUND]') || text.includes('Ticket ID:');

  // Extract ticket details if present
  let ticketDetails = null;
  let mainContent = text;

  if (isTicketRecord) {
    const parts = text.split(/\[LIVE DATABASE RECORD FOUND\]:/i);
    mainContent = parts[0].trim ? parts[0].trim() : parts[0];
    const recordText = parts[1] || text;

    const getVal = (key) => {
      const reg = new RegExp(`${key}:\\s*(.+)`, 'i');
      const m = recordText.match(reg);
      return m ? m[1].trim() : '';
    };

    const ticketId = getVal('Ticket ID') || (text.match(/\b(GR-\d{4}-\d{3}|NS-\d{4}-\d{5}|TICK-[A-Z0-9]{6})\b/i) || [])[0];
    if (ticketId) {
      ticketDetails = {
        id: ticketId,
        title: getVal('Title'),
        department: getVal('Department'),
        status: getVal('Status'),
        officer: getVal('Assigned Officer'),
        location: getVal('Location'),
        overdue: getVal('Overdue'),
      };
    }
  }

  // Split lines into blocks (headings, lists, paragraphs)
  const lines = mainContent.split('\n');
  const blocks = [];
  let currentList = null;

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (!trimmed) {
      if (currentList) {
        blocks.push(currentList);
        currentList = null;
      }
      return;
    }

    // Check for Headings (### Header or ## Header)
    if (trimmed.startsWith('#')) {
      if (currentList) {
        blocks.push(currentList);
        currentList = null;
      }
      const level = (trimmed.match(/^#+/) || ['#'])[0].length;
      const title = trimmed.replace(/^#+\s*/, '');
      blocks.push(
        <h4
          key={`head-${idx}`}
          className={`font-bold mt-3 mb-1.5 flex items-center gap-1.5 ${
            level <= 2 ? 'text-base border-b border-border-subtle pb-1' : 'text-xs md:text-sm'
          }`}
          style={{ color: '#0B2D5E' }}
        >
          <span className="w-1.5 h-3.5 bg-saffron-action rounded-full inline-block" />
          {parseInlineStyles(title, navigate)}
        </h4>
      );
      return;
    }

    // Check for Bullet points (- item or * item or • item)
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)/);
    if (bulletMatch) {
      if (!currentList || currentList.type !== 'ul') {
        if (currentList) blocks.push(currentList);
        currentList = { type: 'ul', items: [], key: `ul-${idx}` };
      }
      currentList.items.push(bulletMatch[1]);
      return;
    }

    // Check for Numbered lists (1. item)
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
    if (numMatch) {
      if (!currentList || currentList.type !== 'ol') {
        if (currentList) blocks.push(currentList);
        currentList = { type: 'ol', items: [], key: `ol-${idx}` };
      }
      currentList.items.push(numMatch[2]);
      return;
    }

    // Regular paragraph line
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }

    blocks.push(
      <p key={`p-${idx}`} className="mb-2 leading-relaxed text-navy-ink/90">
        {parseInlineStyles(trimmed, navigate)}
      </p>
    );
  });

  if (currentList) {
    blocks.push(currentList);
  }

  return (
    <div className="ai-response-content space-y-2 text-xs md:text-sm">
      <style>{selectionStyle}</style>
      {/* Main Blocks */}
      {blocks.map((block) => {
        if (block.type === 'ul') {
          return (
            <ul key={block.key} className="space-y-1.5 my-2 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-navy-ink/90">
                  <span className="material-symbols-outlined text-[15px] text-growth-green shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <div className="flex-1 leading-relaxed">{parseInlineStyles(item, navigate)}</div>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={block.key} className="space-y-2 my-2 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-navy-ink/90">
                  <span className="w-5 h-5 rounded-full bg-saffron-action/15 text-saffron-action text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 border border-saffron-action/30">
                    {i + 1}
                  </span>
                  <div className="flex-1 leading-relaxed">{parseInlineStyles(item, navigate)}</div>
                </li>
              ))}
            </ol>
          );
        }

        return block;
      })}

      {/* Structured Ticket Live Record Card */}
      {ticketDetails && (
        <div className="mt-3 bg-surface-container/60 border border-saffron-action/40 rounded-xl p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-saffron-action text-[20px]">
                receipt_long
              </span>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold block">
                  Official Grievance Record
                </span>
                <span className="text-xs font-mono font-bold text-navy-ink">
                  {ticketDetails.id}
                </span>
              </div>
            </div>
            {ticketDetails.status && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  ticketDetails.status.toLowerCase().includes('resolved')
                    ? 'bg-growth-green/10 text-growth-green border-growth-green/30'
                    : ticketDetails.status.toLowerCase().includes('in progress')
                    ? 'bg-saffron-action/10 text-saffron-action border-saffron-action/30'
                    : 'bg-navy-ink/10 text-navy-ink border-navy-ink/30'
                }`}
              >
                {ticketDetails.status}
              </span>
            )}
          </div>

          {ticketDetails.title && (
            <p className="text-xs font-semibold text-navy-ink">{ticketDetails.title}</p>
          )}

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {ticketDetails.department && (
              <div>
                <span className="text-on-surface-variant block">Department:</span>
                <span className="font-medium text-navy-ink">{ticketDetails.department}</span>
              </div>
            )}
            {ticketDetails.officer && (
              <div>
                <span className="text-on-surface-variant block">Assigned Officer:</span>
                <span className="font-medium text-navy-ink">{ticketDetails.officer}</span>
              </div>
            )}
            {ticketDetails.location && (
              <div>
                <span className="text-on-surface-variant block">Location:</span>
                <span className="font-medium text-navy-ink">{ticketDetails.location}</span>
              </div>
            )}
            {ticketDetails.overdue && (
              <div>
                <span className="text-on-surface-variant block">Overdue Status:</span>
                <span
                  className={`font-semibold ${
                    ticketDetails.overdue === 'Yes' ? 'text-error' : 'text-growth-green'
                  }`}
                >
                  {ticketDetails.overdue === 'Yes' ? '⚠️ Overdue (Escalated)' : 'On Schedule'}
                </span>
              </div>
            )}
          </div>

          <div className="pt-1 flex justify-end">
            <button
              onClick={() => navigate(`/track?id=${ticketDetails.id}`)}
              className="px-3 py-1 bg-navy-ink hover:bg-saffron-action text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <span>Track Live Status</span>
              <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormattedMessage;
