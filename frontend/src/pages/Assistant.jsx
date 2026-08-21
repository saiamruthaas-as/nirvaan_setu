import React, { useState, useRef, useEffect } from 'react';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import FormattedMessage from '../components/FormattedMessage';

// Suggested prompt chips for Pre-Login
const PRE_LOGIN_PROMPTS = [
  "What changed in this year's tax regime?",
  "Is my crypto income taxed?",
  "How do I get a trade license?",
  "When is garbage collected in my area?",
];

// Context-aware extra prompt chips for Post-Login
const POST_LOGIN_PROMPTS = [
  "What is the status of my complaint TICK-8F4A2C?",
  "Recommend schemes matching my profile",
  "How do I escalate my overdue water complaint?",
  "What changed in this year's tax regime?",
];

// Self-contained Q&A pairs pre-formatted with clean markdown headers and bullet points
const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'assistant',
    text: `### 🙏 Namaste!
I am your **Nirvaran Setu AI Assistant**. I provide clear guidance on:
- **Grievance Resolution**: Submitting and tracking local complaints.
- **Government Schemes**: PM-KISAN, PMAY-U, and Ayushman Bharat eligibility.
- **Tax Literacy**: Simple breakdown of tax rules & municipal services.

How can I assist you today?`,
    timestamp: '10:00 AM',
  },
  {
    id: 'msg-2',
    sender: 'user',
    text: "What changed in this year's tax regime?",
    timestamp: '10:01 AM',
  },
  {
    id: 'msg-3',
    sender: 'assistant',
    text: `### 📊 New Tax Regime Highlights
Here are the primary updates under the revised tax rules:
- **Standard Deduction**: Increased to **₹75,000** for salaried employees.
- **Tax-Free Threshold**: Income up to **₹7 Lakh** is effectively tax-free under rebate rules.
- **No Proofs Needed**: No Section 80C investment proofs are required to claim these revised rates.`,
    timestamp: '10:01 AM',
  },
];


/**
 * Assistant Component
 *
 * Implements MASTER WORKFLOW Section 7:
 * - Single chatbot, context-aware based on login state.
 * - PRE-LOGIN: general scheme guidance, tax literacy Q&A, FAQs.
 * - POST-LOGIN: includes grievance status lookup & personalized scheme recommendations.
 */
export const Assistant = () => {

  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [activeTab, setActiveTab] = useState('assistant');
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [speakingId, setSpeakingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);


  const toggleSpeakMessage = (msgId, text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown characters before reading aloud
    const cleanText = text.replace(/[*#`_\-[\]]/g, ' ').replace(/\n+/g, '. ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyMessage = (msgId, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };


  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const toggleMicRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Microphone recording is not supported in this browser.');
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

        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append('file', audioBlob, 'assistant_voice.webm');

          const res = await fetch('http://localhost:8000/api/audio/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (res.ok) {
            const data = await res.json();
            if (data.transcript && data.transcript.trim()) {
              const text = data.transcript.trim();
              setInputText((prev) => (prev ? prev + ' ' + text : text));
            }
          }
        } catch (err) {
          console.log('Voice transcribe error in Assistant:', err);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone permission error:', err);
      setIsRecording(false);
    }
  };

  const suggestedPrompts = isAuthenticated ? POST_LOGIN_PROMPTS : PRE_LOGIN_PROMPTS;
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  // Handle sending query to Groq AI Assistant API
  const handleSendMessage = async (textToSend) => {
    const text = typeof textToSend === 'string' ? textToSend : inputText;
    if (!text || !text.trim()) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      const res = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text.trim(),
          history: messages.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.text,
          })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const replyMsg = {
          id: `reply-${Date.now()}`,
          sender: 'assistant',
          text: data.response || 'Namaste! I am your AI assistant for Nirvaran Setu.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, replyMsg]);
      } else {
        const replyMsg = {
          id: `reply-${Date.now()}`,
          sender: 'assistant',
          text: 'Namaste! I am your Nirvaran Setu AI assistant. Enter your grievance tracking ID to get live status, or ask about government welfare schemes.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, replyMsg]);
      }
    } catch (err) {
      console.log('AI Chatbot fetch note:', err);
      const replyMsg = {
        id: `reply-${Date.now()}`,
        sender: 'assistant',
        text: 'To track your grievance status, enter your Tracking ID (e.g. GR-2024-582 or NS-2026-10294) in the Track Grievance search bar.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-primary-container">
      {/* Header */}
      <Header
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        showLanguageSelector={true}
        showSimpleMode={true}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[840px] mx-auto px-margin-mobile md:px-margin-desktop py-4 md:py-6 flex flex-col pb-24 md:pb-6">
        {/* Capability Header Banner */}
        <div className="bg-surface-white border border-border-subtle rounded-xl p-3.5 shadow-2xs mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-growth-green/10 text-growth-green flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">smart_toy</span>
            </div>
            <div>
              <h2 className="text-xs font-bold text-navy-ink">Nirvaran AI Assistant</h2>
              <p className="text-[11px] text-on-surface-variant">
                {isAuthenticated
                  ? `Authenticated as ${user.name || 'Citizen'} • Grievance lookup & scheme guidance enabled`
                  : 'Public Mode • General scheme guidance & tax literacy Q&A'}
              </p>
            </div>
          </div>
          {isAuthenticated && (
            <span className="px-2 py-0.5 rounded-full bg-growth-green/10 text-growth-green text-[10px] font-bold border border-growth-green/30">
              Personalized
            </span>
          )}
        </div>

        {/* Chat Message List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-[380px] max-h-[55vh]">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';

            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-navy-ink text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold shadow-2xs">
                    NS
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-4 shadow-2xs text-xs md:text-sm leading-relaxed transition-all ${
                    isUser
                      ? 'bg-navy-ink text-white rounded-tr-none'
                      : 'bg-surface-white text-navy-ink border border-border-subtle rounded-tl-none'
                  }`}
                >
                  <FormattedMessage text={msg.text} isUser={isUser} />

                  <div
                    className={`flex items-center justify-between border-t border-border-subtle/50 mt-3 pt-2 text-[10px] ${
                      isUser ? 'text-white/70' : 'text-on-surface-variant'
                    }`}
                  >
                    <span>{msg.timestamp}</span>

                    {!isUser && (
                      <div className="flex items-center gap-1">
                        {/* Listen via TTS */}
                        <button
                          type="button"
                          onClick={() => toggleSpeakMessage(msg.id, msg.text)}
                          className={`p-1 rounded hover:bg-surface-container transition-colors flex items-center gap-0.5 font-medium ${
                            speakingId === msg.id ? 'text-saffron-action font-bold animate-pulse' : 'text-on-surface-variant hover:text-navy-ink'
                          }`}
                          title={speakingId === msg.id ? 'Stop audio' : 'Listen to message'}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {speakingId === msg.id ? 'volume_off' : 'volume_up'}
                          </span>
                          <span>{speakingId === msg.id ? 'Stop' : 'Listen'}</span>
                        </button>

                        {/* Copy text */}
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="p-1 rounded hover:bg-surface-container transition-colors flex items-center gap-0.5 text-on-surface-variant hover:text-navy-ink font-medium"
                          title="Copy response"
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {copiedId === msg.id ? 'check' : 'content_copy'}
                          </span>
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            );
          })}

          {/* Thinking Skeleton Typing Indicator */}
          {isThinking && (
            <div className="flex gap-2.5 justify-start">
              <div className="w-7 h-7 rounded-full bg-navy-ink text-white flex items-center justify-center shrink-0 text-xs font-bold">
                NS
              </div>
              <div className="bg-surface-white border border-border-subtle rounded-xl rounded-tl-none p-3 shadow-2xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-saffron-action animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-saffron-action animate-bounce delay-100" />
                <span className="w-2 h-2 rounded-full bg-saffron-action animate-bounce delay-200" />
                <span className="text-xs text-on-surface-variant font-medium ml-1">
                  Searching knowledge base...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompt Chips */}
        <div className="mt-3 pt-2">
          <p className="text-[11px] font-bold text-on-surface-variant mb-1.5">
            Suggested Questions:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                className="bg-surface-white hover:bg-surface-container border border-border-subtle text-navy-ink text-[11px] font-medium px-2.5 py-1 rounded-full transition-colors shadow-2xs text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Controls Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="mt-3 bg-surface-white border border-border-subtle rounded-xl p-2 shadow-sm flex items-center gap-2"
        >
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleMicRecording}
            disabled={isTranscribing}
            title={isTranscribing ? 'Transcribing...' : isRecording ? 'Recording... click to stop' : 'Voice search (Dictation)'}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
              isRecording
                ? 'bg-error text-white animate-pulse shadow-xs'
                : isTranscribing
                ? 'bg-saffron-action/20 text-saffron-action animate-spin'
                : 'bg-surface-container text-navy-ink hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isTranscribing ? 'sync' : isRecording ? 'mic_off' : 'mic'}
            </span>
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isTranscribing
                ? '✨ Transcribing multilingual voice with Groq Whisper...'
                : isRecording
                ? '🔴 Recording live voice... speak in any language'
                : isAuthenticated
                ? 'Ask about schemes, taxes, or complaint status...'
                : 'Ask any question about schemes or tax rules...'
            }
            className="flex-grow bg-transparent text-xs md:text-sm text-navy-ink placeholder:text-on-surface-variant/70 outline-none px-1"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shadow-xs ${
              inputText.trim()
                ? 'bg-saffron-action hover:bg-[#e68a2e] text-white cursor-pointer'
                : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Assistant;
