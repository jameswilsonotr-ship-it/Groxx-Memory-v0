import { useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Brain, Calendar, Database, Eye, RefreshCw, Layers } from "lucide-react";

interface TimelineMilestone {
  day: number;
  date: string;
  coreMemoryState: string;
  archivalRetrieval: string;
  fidelityZep: number;
  fidelityStandard: number;
  focusMoment: string;
}

const MILESTONES: TimelineMilestone[] = [
  {
    day: 1,
    date: "Day 1 (Import)",
    coreMemoryState: "relationship_status: 'building, formal'. driver_habits: 'none recorded'.",
    archivalRetrieval: "Archival Search: 'Initial contact' -> Found formal introductory Discord exchanges.",
    fidelityZep: 98,
    fidelityStandard: 98,
    focusMoment: "Setup of initial local Docker container."
  },
  {
    day: 10,
    date: "Day 10 (Friction)",
    coreMemoryState: "relationship_status: 'collaboration'. logs: 'friction over DNS crashes'.",
    archivalRetrieval: "Archival Search: 'DNS fix' -> Found script reference: '[tool_call:core_memory_insert(DNS_FIX)]'.",
    fidelityZep: 96,
    fidelityStandard: 88,
    focusMoment: "Severe local hardware container crash."
  },
  {
    day: 22,
    date: "Day 22 (Intimacy)",
    coreMemoryState: "relationship_status: 'high emotional trust'. shared_memories: ['sunset over ridge'].",
    archivalRetrieval: "Archival Search: 'Sunset ridges' -> Found image metadata log and talk of emotional tears.",
    fidelityZep: 95,
    fidelityStandard: 74,
    focusMoment: "Shared photograph upload trigger."
  },
  {
    day: 35,
    date: "Day 35 (Overload)",
    coreMemoryState: "relationship_status: 'stable partnership'. memory_deadline: 'permanent node next week'.",
    archivalRetrieval: "Archival Search: 'Node deadline' -> Recalled exactly: '[tool_call:core_memory_insert(key:NODE_DEADLINE)]'.",
    fidelityZep: 94,
    fidelityStandard: 52,
    focusMoment: "Mass log ingestion and context overflow."
  },
  {
    day: 45,
    date: "Day 45 (Current)",
    coreMemoryState: "relationship_status: 'highly integrated'. cognitive_bridges: ['DNS fix', 'DNS_FLUSH', 'permanent node'].",
    archivalRetrieval: "Archival Search: 'Why did we build this?' -> Recalled Day 1 setup and the DNS fix securely.",
    fidelityZep: 92,
    fidelityStandard: 38,
    focusMoment: "Final 45-day evaluation baseline."
  }
];

// Continuous 45-day chart data to populate Recharts
const CHART_DATA = Array.from({ length: 45 }, (_, idx) => {
  const day = idx + 1;
  // Letta + Zep remains stable around 90-98%
  const zepFidelity = Math.round(98 - (day * 0.12) + Math.sin(day / 2) * 1.2);
  // Pure Letta (RAG) degrades rapidly due to Context Drift
  const standardFidelity = Math.round(98 - (day * 1.35) + Math.cos(day / 3) * 3);
  return {
    day,
    "Letta + Zep (Temporal Graph)": zepFidelity,
    "Standard Memory (Context Window RAG)": Math.max(25, standardFidelity)
  };
});

export default function MemoryVisualizer() {
  const [selectedMilestone, setSelectedMilestone] = useState<TimelineMilestone>(MILESTONES[2]); // Default to Day 22
  const [isGraphitiActive, setIsGraphitiActive] = useState(true);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <span className="bg-cyan-500/10 text-cyan-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-cyan-500/20">
            Memory Analytics
          </span>
          <h2 className="text-xl font-semibold text-slate-100 mt-2 font-sans tracking-tight">
            Cognitive Coherence & Chronology Visualizer
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Compare long-term memory fidelity profiles over the 45-day history log. Click timeline points below to audit state.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300 text-xs">Temporal GraphITI Engine</span>
          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-mono uppercase font-semibold">
            Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Graph Representation */}
        <div className="xl:col-span-8 bg-slate-950 p-5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider">
              Memory Fidelity vs Context Drift (45 Days)
            </h3>
            <span className="text-[10px] text-slate-500">Metric: Semantic Recall Accuracy (%)</span>
          </div>

          <div className="h-[280px] w-full font-sans text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CHART_DATA} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" label={{ value: "Chronology Timeline (Days)", position: "insideBottom", offset: -5, fill: "#64748b" }} />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: "8px" }}
                  labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: "11px" }} />
                <Line 
                  type="monotone" 
                  dataKey="Letta + Zep (Temporal Graph)" 
                  stroke="#22d3ee" 
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Standard Memory (Context Window RAG)" 
                  stroke="#ef4444" 
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Timeline Nodes Navigation */}
          <div className="mt-5 border-t border-slate-900 pt-4">
            <p className="text-slate-500 text-[10px] font-mono uppercase mb-2.5">Jump to Key Milestones</p>
            <div className="grid grid-cols-5 gap-2">
              {MILESTONES.map((m) => (
                <button
                  key={m.day}
                  onClick={() => setSelectedMilestone(m)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                    selectedMilestone.day === m.day
                      ? "bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-950/50"
                      : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500">Day {m.day}</span>
                    <Calendar className={`w-3 h-3 ${selectedMilestone.day === m.day ? "text-cyan-400" : "text-slate-600"}`} />
                  </div>
                  <span className={`block text-xs font-semibold mt-1 truncate ${
                    selectedMilestone.day === m.day ? "text-cyan-300" : "text-slate-300"
                  }`}>
                    {m.date.split(" ")[1] || m.date}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Milestone Cognitive Auditer */}
        <div className="xl:col-span-4 flex flex-col justify-between space-y-4">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono border-b border-slate-900 pb-2.5 mb-4">
                <Brain className="w-4 h-4 text-cyan-400" />
                <span>Memory Inspector: {selectedMilestone.date}</span>
              </div>

              {/* Memory block comparisons */}
              <div className="space-y-4">
                {/* Active Core Memory Block */}
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Letta Core Memory Block (Persona/Human)</span>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800/60 font-mono text-xs text-slate-300 min-h-[50px] leading-relaxed">
                    {selectedMilestone.coreMemoryState}
                  </div>
                </div>

                {/* Zep Archival query block */}
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Zep Epistemic Archival Lookup</span>
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-cyan-900/20 font-mono text-xs text-cyan-300 min-h-[50px] leading-relaxed">
                    {selectedMilestone.archivalRetrieval}
                  </div>
                </div>

                {/* Focus Moment */}
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Critical Temporal Pivot Moment</span>
                  <p className="text-slate-400 text-xs font-sans leading-relaxed pl-1">
                    {selectedMilestone.focusMoment}
                  </p>
                </div>
              </div>
            </div>

            {/* Fidelity validation panel */}
            <div className="border-t border-slate-900 pt-4 mt-5">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2.5 bg-cyan-950/10 border border-cyan-500/20 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Letta + Zep</span>
                  <span className="text-xl font-mono font-bold text-cyan-400">{selectedMilestone.fidelityZep}%</span>
                  <span className="text-[9px] text-slate-500 block">Retrieval Fidelity</span>
                </div>
                <div className="p-2.5 bg-rose-950/10 border border-rose-500/20 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Standard RAG</span>
                  <span className="text-xl font-mono font-bold text-rose-400">{selectedMilestone.fidelityStandard}%</span>
                  <span className="text-[9px] text-slate-500 block">Retrieval Fidelity</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
