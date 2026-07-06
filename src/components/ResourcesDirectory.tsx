import { useState } from "react";
import { RESEARCHED_RESOURCES } from "../data";
import { ExternalLink, Copy, Check, Bookmark, BookOpen, Link, FileText } from "lucide-react";

export default function ResourcesDirectory() {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const copySingleUrl = (key: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedStates((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates((prev) => ({ ...prev, [key]: false }));
    }, 1500);
  };

  const getBundledContextMarkdown = () => {
    let md = `## PROJECT LIV RESEARCHED CONTEXT LIBRARY\n`;
    md += `Below are high-value academic and developer source materials to supplement Project Liv's memory and vocal turn-taking parameters.\n\n`;
    RESEARCHED_RESOURCES.forEach((res, i) => {
      md += `### ${i + 1}. ${res.title}\n`;
      md += `- **URL**: ${res.url}\n`;
      md += `- **Category**: ${res.category}\n`;
      md += `- **Role in Project**: ${res.description}\n\n`;
    });
    md += `*Use this context compilation inside active Grok Project contexts or Gemini Gems to anchor cognitive frameworks.*`;
    return md;
  };

  const copyAllContext = () => {
    navigator.clipboard.writeText(getBundledContextMarkdown());
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-5 mb-6 gap-4">
        <div>
          <span className="bg-purple-500/10 text-purple-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-purple-500/20">
            Researched Library
          </span>
          <h2 className="text-xl font-semibold text-slate-100 mt-2 font-sans tracking-tight">
            Gemini Gem & Grok Project Context Materials
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Carefully curated links and documentation to seed long-term cognitive intelligence boundaries.
          </p>
        </div>

        <button
          onClick={copyAllContext}
          className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-purple-950/20 shrink-0"
        >
          {copiedAll ? (
            <>
              <Check className="w-4 h-4" />
              <span>Context Block Copied!</span>
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              <span>Copy All for Agent Context</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {RESEARCHED_RESOURCES.map((res) => (
          <div
            key={res.keyVal}
            className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase font-semibold ${
                  res.category === "Core" 
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/10" 
                    : res.category === "Voice"
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                      : res.category === "Memory"
                        ? "bg-purple-500/10 text-purple-400 border border-purple-500/10"
                        : "bg-slate-900 text-slate-500 border border-slate-800"
                }`}>
                  {res.category}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => copySingleUrl(res.keyVal, res.url)}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded border border-slate-800 transition-all cursor-pointer"
                    title="Copy Link URL"
                  >
                    {copiedStates[res.keyVal] ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Link className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={res.url}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded border border-slate-800 transition-all cursor-pointer"
                    title="Visit Official Documentation"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <h4 className="text-slate-200 font-semibold text-sm leading-snug hover:text-cyan-400 transition-all">
                {res.title}
              </h4>
              <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                {res.description}
              </p>
            </div>

            <div className="border-t border-slate-900 pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>Anchor reference</span>
              <span className="text-slate-400">/{res.keyVal}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 bg-slate-950 p-4 rounded-lg border border-slate-850/60 flex items-center gap-3">
        <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20">
          <BookOpen className="w-5 h-5" />
        </div>
        <p className="text-slate-400 text-xs leading-relaxed">
          <strong>Tip for tonight:</strong> Copying the <strong>Context Block</strong> (top right) compiles all researched materials into standard instructions. Paste it directly as custom memory in your **Grok-beta runtime** or **Gemini Custom Instructions** to keep the systems highly aligned on the same topological boundaries.
        </p>
      </div>
    </div>
  );
}
