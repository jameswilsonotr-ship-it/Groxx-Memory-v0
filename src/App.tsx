import { useState } from "react";
import DeliverablesConsole from "./components/DeliverablesConsole";
import LatencySimulator from "./components/LatencySimulator";
import MemoryVisualizer from "./components/MemoryVisualizer";
import LogScrubber from "./components/LogScrubber";
import ResourcesDirectory from "./components/ResourcesDirectory";
import { Brain, Clock, Code, Database, Library, Settings, CheckCircle2 } from "lucide-react";

export default function App() {
  const [activeView, setActiveView] = useState<"deliverables" | "scrubber" | "latency" | "memory" | "resources">("deliverables");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Top Banner Status Header */}
      <div className="bg-slate-900 border-b border-slate-800/80 px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-600/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight font-sans text-white">Project Liv Orchestrator</h1>
              <span className="bg-emerald-500/15 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/25 uppercase font-semibold">
                Operational
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              ThinkPad X1 Yoga Memory Engineering Panel • Cold-Start & Voice Latency Control Center
            </p>
          </div>
        </div>

        {/* Global configuration metadata blocks */}
        <div className="flex items-center gap-6 text-xs text-slate-500 font-mono">
          <div className="hidden sm:block border-l border-slate-800 pl-4">
            <span className="text-slate-400 block font-semibold text-[10px] uppercase">Target Hardware</span>
            <span className="text-slate-300">Lenovo ThinkPad X1 Yoga Gen 6</span>
          </div>
          <div className="hidden md:block border-l border-slate-800 pl-4">
            <span className="text-slate-400 block font-semibold text-[10px] uppercase">Memory Core</span>
            <span className="text-slate-300">Letta v0.3 / PGVector</span>
          </div>
          <div className="border-l border-slate-800 pl-4">
            <span className="text-slate-400 block font-semibold text-[10px] uppercase">Turn latency goal</span>
            <span className="text-cyan-400 font-bold">&lt; 500ms (Masked)</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation Selector Tabs */}
        <div className="flex flex-wrap gap-2.5 border-b border-slate-800 pb-5 mb-8">
          <button
            onClick={() => setActiveView("deliverables")}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeView === "deliverables"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 border border-cyan-500"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 hover:border-slate-800"
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Deployment Scaffolds</span>
          </button>

          <button
            onClick={() => setActiveView("scrubber")}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeView === "scrubber"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 border border-cyan-500"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 hover:border-slate-800"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Logs ETL Scrubber</span>
          </button>

          <button
            onClick={() => setActiveView("latency")}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeView === "latency"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 border border-cyan-500"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 hover:border-slate-800"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>ADHD Latency Modeler</span>
          </button>

          <button
            onClick={() => setActiveView("memory")}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeView === "memory"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 border border-cyan-500"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 hover:border-slate-800"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Memory Fidelity Graph</span>
          </button>

          <button
            onClick={() => setActiveView("resources")}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeView === "resources"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-900/20 border border-cyan-500"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 hover:border-slate-800"
            }`}
          >
            <Library className="w-4 h-4" />
            <span>Researched Library Contexts</span>
          </button>
        </div>

        {/* Dynamic Panel Mounting */}
        <main className="space-y-8 animate-fade-in duration-350">
          {activeView === "deliverables" && <DeliverablesConsole />}
          {activeView === "scrubber" && <LogScrubber />}
          {activeView === "latency" && <LatencySimulator />}
          {activeView === "memory" && <MemoryVisualizer />}
          {activeView === "resources" && <ResourcesDirectory />}
        </main>

        {/* Project Target Goals Checklist Footer */}
        <div className="mt-12 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-3 mb-4 gap-2">
            <h3 className="text-slate-200 font-semibold text-xs font-mono uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>Project Liv Target Deployment Verification Checklist</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Status: All Scaffolds Prepared</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Docker PoC</span>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-300">Letta Core Persistent Stack</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Latency masking</span>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-300">Async Exhale Shim Configured</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Logs processing</span>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-300">ChronologyArc JSONL Export</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Audio Codec</span>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-300">mSBC WirePlumber Fix</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
