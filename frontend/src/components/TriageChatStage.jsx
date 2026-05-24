import { useCallback, useEffect, useRef, useState } from 'react';
import { GREETINGS, LANGUAGES, SPEECH_LANG_CODES } from '../constants/languages';
import { speakText, stopSpeaking } from '../utils/speech';

const SpeechRecognition =
  typeof window !== 'undefined' &&
  (window.SpeechRecognition || window.webkitSpeechRecognition);

export default function TriageChatStage({
  patient,
  chatHistory,
  language,
  onLanguageChange,
  onSendMessage,
  sending,
  error,
}) {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const greeting = GREETINGS[language] || GREETINGS.English;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    if (chatHistory.length === 0) {
      speakText(greeting, language);
      return;
    }
    const last = chatHistory[chatHistory.length - 1];
    if (last.role === 'assistant') {
      speakText(last.content, language);
    }
  }, [chatHistory, language, greeting]);

  useEffect(() => () => stopSpeaking(), []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setListening(false);
  }, []);

  useEffect(() => () => stopListening(), [stopListening]);

  const toggleMic = () => {
    setSpeechError(null);

    if (!SpeechRecognition) {
      setSpeechError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (listening) {
      stopListening();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_CODES[language] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setInput((prev) => {
          const base = prev.trim();
          return base ? `${base} ${finalTranscript.trim()}` : finalTranscript.trim();
        });
      } else if (interimTranscript) {
        setInput(interimTranscript);
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        setSpeechError(
          event.error === 'not-allowed'
            ? 'Microphone access denied. Please allow microphone permission.'
            : `Voice input error: ${event.error}`
        );
      }
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    stopListening();
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 shrink-0 border-r border-slate-700 bg-slate-900 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Patient Info
          </h2>
          <div className="mt-6 space-y-4">
            <InfoRow label="Name" value={patient.name} />
            <InfoRow label="Age" value={`${patient.age} years`} />
            <InfoRow label="Gender" value={patient.gender} />
          </div>
          <div className="mt-8 rounded-lg bg-teal-500/10 p-4 text-sm text-teal-300">
            Answer the triage agent&apos;s questions one at a time. Your responses help route you
            to the right department.
          </div>
        </aside>

        <main className="flex flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Clinical Triage Chat</h1>
              <p className="text-sm text-slate-400">Step 2 of 3 — Symptom assessment</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <label htmlFor="language-select" className="text-xs font-medium text-slate-500">
                Language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                disabled={sending}
                className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-white focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="mx-auto max-w-3xl space-y-4">
              {chatHistory.length === 0 && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-2xl bg-slate-800 px-5 py-3 text-slate-100">
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{greeting}</p>
                  </div>
                </div>
              )}
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                      msg.role === 'user'
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-800 text-slate-100'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-base leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-slate-800 px-5 py-3 text-slate-400">
                    <span className="inline-flex gap-1">
                      <span className="animate-bounce">.</span>
                      <span className="animate-bounce [animation-delay:0.1s]">.</span>
                      <span className="animate-bounce [animation-delay:0.2s]">.</span>
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {(error || speechError) && (
            <p className="mx-6 mb-2 rounded-lg bg-red-500/10 px-4 py-2 text-center text-red-400">
              {error || speechError}
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-700 bg-slate-900/80 px-6 py-4"
          >
            <div className="mx-auto flex max-w-3xl items-center gap-2">
              <div className="relative flex flex-1 items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    listening ? 'Listening… speak now' : 'Describe your symptoms…'
                  }
                  disabled={sending}
                  className="w-full rounded-xl border border-slate-600 bg-slate-800 py-3 pl-5 pr-14 text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={sending || !SpeechRecognition}
                  title={
                    SpeechRecognition
                      ? listening
                        ? 'Stop listening'
                        : 'Voice input'
                      : 'Voice input not supported'
                  }
                  className={`absolute right-2 flex h-10 w-10 items-center justify-center rounded-full transition ${
                    listening
                      ? 'animate-pulse bg-red-600 text-white ring-2 ring-red-400 ring-offset-2 ring-offset-slate-900'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <MicIcon />
                </button>
              </div>
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="shrink-0 rounded-xl bg-teal-600 px-8 py-3 font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </div>
            {listening && (
              <p className="mx-auto mt-2 max-w-3xl text-center text-sm text-red-400">
                Listening… tap the mic again to stop
              </p>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}

function MicIcon() {
  return (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3a5 5 0 01-10 0H5a7 7 0 0014 0h-2zm-2 6v2h4v2H6v-2h4v-2H6v-2h12v2h-2z" />
    </svg>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase text-slate-500">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-white">{value}</dd>
    </div>
  );
}
