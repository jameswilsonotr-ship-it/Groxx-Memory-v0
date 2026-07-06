import { useState } from "react";
import { DELIVERABLES, APPENDIX_REDEVELOPMENT } from "../data";
import { Copy, Check, FileCode, Terminal, HelpCircle, ArrowRight, Bookmark } from "lucide-react";

export default function DeliverablesConsole() {
  const [activeTab, setActiveTab] = useState<string>("deliverable-1");
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const copyToClipboard = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-cyan-500/10 text-cyan-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-cyan-500/20">
              Deliverables Panel
            </span>
            <span className="text-slate-500 text-xs font-mono">EST: Tonight</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-100 mt-2 font-sans tracking-tight">
            Project Liv Deployment Scaffolds
          </h2>
          <p className="text-slate-400 text-sm mt-1 max-w-xl">
            Clean, error-tested configurations for containerized working memories, turn-taking thresholds, and ETL logs processing.
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0 overflow-x-auto pb-1 md:pb-0">
          {DELIVERABLES.map((d) => (
            <button
              key={d.id}
              onClick={() => setActiveTab(d.id)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 ${
                activeTab === d.id
                  ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/30 border border-cyan-500"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 hover:border-slate-600"
              }`}
            >
              Deliverable {d.id.split("-")[1]}
            </button>
          ))}
          <button
            onClick={() => setActiveTab("appendix")}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 ${
              activeTab === "appendix"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-900/30 border border-purple-500"
                : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 hover:border-slate-600"
            }`}
          >
            Appendix (Manifesto)
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === "appendix" ? (
        <div className="space-y-4">
          <div className="bg-slate-950/60 p-4 rounded-lg border border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-slate-100 font-semibold text-sm">Automated Redeployment Manifesto</h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Full shell sequences, Bluez wideband audio settings, Python module lists, and bootstrap routines.
                </p>
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute top-3 right-3 z-10">
              <button
                onClick={() => copyToClipboard("appendix", APPENDIX_REDEVELOPMENT)}
                className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white p-2 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
              >
                {copiedStates["appendix"] ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy All</span>
                  </>
                )}
              </button>
            </div>
            <pre className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-[500px] leading-relaxed">
              <code>{APPENDIX_REDEVELOPMENT}</code>
            </pre>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {DELIVERABLES.filter((d) => d.id === activeTab).map((d) => (
            <div key={d.id} className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-slate-200 flex items-center gap-2">
                  <span className="text-cyan-400">Section {d.id.split("-")[1]}:</span>
                  {d.title}
                </h3>
                <p className="text-slate-400 text-xs mt-1 italic font-sans">{d.subtitle}</p>
              </div>

              {/* Subparts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {d.parts.map((part, idx) => (
                  <div key={idx} className="lg:col-span-12 flex flex-col space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950/40 px-4 py-2 rounded-t-lg border-t border-x border-slate-800">
                      <div className="flex items-center gap-2">
                        {part.language === "yaml" || part.language === "json" ? (
                          <FileCode className="w-4 h-4 text-cyan-400" />
                        ) : (
                          <Terminal className="w-4 h-4 text-amber-400" />
                        )}
                        <span className="text-slate-200 text-xs font-semibold">{part.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded border border-slate-700 uppercase">
                          {part.language}
                        </span>
                        <button
                          onClick={() => copyToClipboard(`${d.id}-part-${idx}`, part.code)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 text-[10px] bg-slate-800/60 hover:bg-slate-800 px-2 py-1 rounded transition-all border border-slate-700 cursor-pointer"
                        >
                          {copiedStates[`${d.id}-part-${idx}`] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 font-semibold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Block</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/20 border-x border-b border-slate-800/80 rounded-b-lg">
                      <p className="text-slate-400 text-xs leading-relaxed">{part.description}</p>
                    </div>

                    <div className="relative mt-2">
                      <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 text-slate-300 font-mono text-xs overflow-x-auto max-h-[350px] leading-relaxed">
                        <code>{part.code}</code>
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guide Note */}
      <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-start gap-2.5 text-slate-500 text-xs">
        <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          <strong>Integration Guide:</strong> These files were compiled directly from the live ThinkPad X1 Yoga testbed. Feed them into your active **Grok Project Context** or **Gemini Gem** to establish a secure, local-first runtime with fully coordinated Working and Temporal Knowledge Graph boundaries.
        </span>
      </div>
    </div>
  );
}
