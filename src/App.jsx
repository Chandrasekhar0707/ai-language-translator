import { useState, useRef } from "react";
import { ArrowLeftRight, Copy, Check, Loader2, KeyRound, Settings2, X, Languages } from "lucide-react";
import './input.css'

const LANGUAGES = [
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "hi", name: "Hindi" },
  { code: "bn", name: "Bengali" },
  { code: "or", name: "Odia" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese (Simplified)" },
  { code: "ar", name: "Arabic" },
  { code: "ru", name: "Russian" },
  { code: "nl", name: "Dutch" },
  { code: "tr", name: "Turkish" },
  { code: "sw", name: "Swahili" },
];

export default function Translator() {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [targetLang, setTargetLang] = useState("es");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [draftKey, setDraftKey] = useState("");

  const outputRef = useRef(null);

  const targetLangName = LANGUAGES.find((l) => l.code === targetLang)?.name || targetLang;

  async function handleTranslate() {
    setError("");
    if (!sourceText.trim()) return;
    if (!apiKey.trim()) {
      setShowSettings(true);
      setError("Add your RapidAPI key to translate.");
      return;
    }

    setLoading(true);
    setTranslatedText("");

    try {
      const response = await fetch(
        "https://google-translate113.p.rapidapi.com/api/v1/translator/text",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "X-RapidAPI-Key": apiKey.trim(),
            "X-RapidAPI-Host": "google-translate113.p.rapidapi.com",
          },
          body: JSON.stringify({
            from: "en",
            to: targetLang,
            text: sourceText,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("That key was rejected. Check it's active and subscribed to Google Translate (google-translate113) on RapidAPI.");
        }
        if (response.status === 429) {
          throw new Error("Rate limit reached on your RapidAPI plan. Wait a bit and try again.");
        }
        throw new Error(data?.message || `Translation failed (status ${response.status}).`);
      }

      const translated = data?.trans;

      if (!translated) {
        throw new Error("No translation came back. Try again.");
      }

      setTranslatedText(translated);
    } catch (err) {
      setError(err.message || "Something went wrong reaching the translation service.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText).catch(() => { });
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleSwap() {
    if (!translatedText) return;
    setSourceText(translatedText);
    setTranslatedText("");
  }

  function saveKey() {
    setApiKey(draftKey);
    setShowSettings(false);
    setError("");
  }

  return (

      <div
        className="min-h-screen w-full flex items-center justify-center p-6"
        style={{
          background: "radial-gradient(circle at 20% 20%, #24314a 0%, #131a29 55%, #0c1120 100%)",
          fontFamily: "'Source Sans 3', ui-sans-serif, system-ui",
        }}
      >
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Source+Sans+3:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
      `}</style>

        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ background: "#C9A227" }}
              >
                <Languages size={18} color="#131a29" strokeWidth={2.5} />
              </div>
              <div>
                <h1
                  className="text-2xl leading-tight"
                  style={{ fontFamily: "'Fraunces', serif", color: "#EDE6D6", fontWeight: 600 }}
                >
                  Lingua Bridge
                </h1>
                <p className="text-xs tracking-wide" style={{ color: "#8A94A6" }}>
                  English, carried across
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setDraftKey(apiKey);
                setShowSettings(true);
              }}
              className="flex items-center gap-2 text-xs px-3 py-2 rounded-full transition-colors"
              style={{
                color: apiKey ? "#EDE6D6" : "#0c1120",
                background: apiKey ? "rgba(237,230,214,0.08)" : "#C9A227",
                border: apiKey ? "1px solid rgba(237,230,214,0.15)" : "1px solid #C9A227",
              }}
            >
              <KeyRound size={14} />
              {apiKey ? "API key set" : "Add API key"}
            </button>
          </div>

          {/* Manuscript card */}
          <div
            className="rounded-2xl overflow-hidden shadow-2xl relative"
            style={{ background: "#EDE6D6", border: "1px solid rgba(0,0,0,0.06)" }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 relative">
              {/* Spine */}
              <div
                className="hidden md:block absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-px"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, rgba(27,36,48,0.25) 0 6px, transparent 6px 12px)",
                }}
              />

              {/* Source pane */}
              <div className="p-6 md:pr-8">
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-xs uppercase tracking-widest font-medium"
                    style={{ color: "#8A94A6", fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    English
                  </span>
                  <span className="text-xs" style={{ color: "#8A94A6" }}>
                    {sourceText.length} chars
                  </span>
                </div>
                <textarea
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Write what you'd like translated…"
                  rows={9}
                  className="w-full bg-transparent resize-none outline-none placeholder:opacity-50"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: "1.15rem",
                    color: "#1B2430",
                    lineHeight: 1.5,
                  }}
                />
              </div>

              {/* Target pane */}
              <div
                className="p-6 md:pl-8 relative"
                style={{ background: "rgba(47,111,107,0.06)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="text-xs uppercase tracking-widest font-medium bg-transparent outline-none cursor-pointer"
                    style={{ color: "#2F6F6B", fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>

                  {translatedText && (
                    <button onClick={handleCopy} className="text-xs flex items-center gap-1" style={{ color: "#8A94A6" }}>
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>

                <div
                  ref={outputRef}
                  className="min-h-[13.5rem]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: "1.15rem",
                    color: "#1B2430",
                    lineHeight: 1.5,
                  }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2 text-sm" style={{ color: "#8A94A6" }}>
                      <Loader2 size={16} className="animate-spin" />
                      Translating…
                    </div>
                  ) : translatedText ? (
                    translatedText
                  ) : (
                    <span style={{ opacity: 0.4 }}>Your {targetLangName} translation will appear here.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div
              className="flex items-center justify-between px-6 py-4"
              style={{ borderTop: "1px solid rgba(27,36,48,0.1)", background: "rgba(27,36,48,0.03)" }}
            >
              <button
                onClick={handleSwap}
                disabled={!translatedText}
                className="flex items-center gap-2 text-sm disabled:opacity-30 transition-opacity"
                style={{ color: "#1B2430" }}
                title="Use translation as new input"
              >
                <ArrowLeftRight size={15} />
                Swap
              </button>

              <button
                onClick={handleTranslate}
                disabled={loading || !sourceText.trim()}
                className="px-6 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-transform active:scale-95 disabled:opacity-40"
                style={{ background: "#C9A227", color: "#131a29" }}
              >
                {loading && <Loader2 size={15} className="animate-spin" />}
                Translate to {targetLangName}
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-4 text-sm px-1" style={{ color: "#E0A458" }}>
              {error}
            </p>
          )}

          <p className="mt-4 text-xs text-center px-1" style={{ color: "#8A94A6" }}>
            Powered by the Google Translate API (google-translate113) on RapidAPI. Your key stays in this session
            only — it isn't saved anywhere.
          </p>
        </div>

        {/* Settings modal */}
        {showSettings && (
          <div
            className="fixed inset-0 flex items-center justify-center p-6 z-50"
            style={{ background: "rgba(12,17,32,0.75)" }}
            onClick={() => setShowSettings(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl p-6"
              style={{ background: "#EDE6D6" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Settings2 size={16} color="#1B2430" />
                  <h2 style={{ fontFamily: "'Fraunces', serif", color: "#1B2430", fontWeight: 600 }} className="text-lg">
                    RapidAPI key
                  </h2>
                </div>
                <button onClick={() => setShowSettings(false)}>
                  <X size={18} color="#8A94A6" />
                </button>
              </div>

              <p className="text-sm mb-3" style={{ color: "#5b6472" }}>
                Subscribe to the "Google Translate" (google-translate113) API on RapidAPI, then paste your key below.
                It's kept only in this browser tab's memory.
              </p>

              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Your X-RapidAPI-Key"
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none mb-4"
                style={{ background: "white", color: "#1B2430", border: "1px solid rgba(27,36,48,0.15)" }}
              />

              <div className="flex gap-2">
                <button
                  onClick={saveKey}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold"
                  style={{ background: "#C9A227", color: "#131a29" }}
                >
                  Save key
                </button>
                <a
                  href="https://rapidapi.com/robust-api-robust-api-default/api/google-translate113"
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-center"
                  style={{ background: "rgba(27,36,48,0.08)", color: "#1B2430" }}
                >
                  Get a key
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}