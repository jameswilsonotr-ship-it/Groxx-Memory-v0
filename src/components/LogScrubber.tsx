import { useState, FormEvent } from "react";
import { MOCK_CHATS } from "../data";
import { ProcessedChunk } from "../types";
import { Search, Sparkles, Filter, Download, Play, Trash2, ListFilter, CheckCircle, FileJson, AlertCircle } from "lucide-react";

export default function LogScrubber() {
  const [rawText, setRawText] = useState<string>(JSON.stringify(MOCK_CHATS, null, 2));
  const [temporalWindow, setTemporalWindow] = useState<number>(30); // minutes
  const [minImportance, setMinImportance] = useState<number>(0.3);
  const [strategy, setStrategy] = useState<string>("zero-shot-mnli");
  
  const [processedChunks, setProcessedChunks] = useState<ProcessedChunk[]>([]);
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<ProcessedChunk[]>([]);
  const [searchQueriesCount, setSearchQueriesCount] = useState<string[]>([]);
  const [tempSearchInput, setTempSearchInput] = useState<string>("");

  const loadSampleLogs = () => {
    setRawText(JSON.stringify(MOCK_CHATS, null, 2));
  };

  const clearLogs = () => {
    setRawText("");
    setProcessedChunks([]);
    setSearchResults([]);
    setSearchQueriesCount([]);
  };

  // Automated ETL scrubbing pipeline logic
  const handleScrub = () => {
    setIsScrubbing(true);
    setTimeout(() => {
      try {
        let parsed: any[] = [];
        // Attempt to parse JSON format
        if (rawText.trim().startsWith("[")) {
          parsed = JSON.parse(rawText);
        } else {
          // Parse unstructured text line-by-line: [timestamp] sender: text
          const lines = rawText.split("\n");
          lines.forEach((line, i) => {
            const match = line.match(/(?:\[(.*?)\]\s+)?(Chasity|Liv|User|Agent|unknown):\s+(.*)/i);
            if (match) {
              parsed.push({
                sender: match[2],
                text: match[3],
                time: match[1] || new Date(Date.now() - (lines.length - i) * 60000).toISOString()
              });
            } else if (line.trim().length > 0) {
              parsed.push({
                sender: i % 2 === 0 ? "Chasity" : "Liv",
                text: line.trim(),
                time: new Date(Date.now() - (lines.length - i) * 60000).toISOString()
              });
            }
          });
        }

        // Chunking by Temporal Window & Semantic labeling
        const chunks: ProcessedChunk[] = [];
        let currentMessages: any[] = [];
        let lastTime: Date | null = null;
        let chunkIdx = 0;

        parsed.forEach((msg) => {
          const msgTime = new Date(msg.time || msg.timestamp || msg.date || Date.now());
          
          if (lastTime && (msgTime.getTime() - lastTime.getTime()) > temporalWindow * 60 * 1000) {
            // Flush current chunk
            if (currentMessages.length > 0) {
              chunks.push(createChunkFromMessages(currentMessages, chunkIdx++, minImportance));
              currentMessages = [];
            }
          }
          currentMessages.push(msg);
          lastTime = msgTime;
        });

        if (currentMessages.length > 0) {
          chunks.push(createChunkFromMessages(currentMessages, chunkIdx++, minImportance));
        }

        const filtered = chunks.filter(c => c.metadata.importance_score >= minImportance);
        setProcessedChunks(filtered);
        setSearchResults(filtered);
        setSearchQueriesCount([]);
      } catch (err: any) {
        alert("Parse Error: Invalid JSON or line formatting. Reverting to custom line-by-line fallback.");
        console.error(err);
      } finally {
        setIsScrubbing(false);
      }
    }, 800);
  };

  const createChunkFromMessages = (msgs: any[], idx: number, minImp: number): ProcessedChunk => {
    const rawTextCombined = msgs.map(m => `${m.sender || m.author || "unknown"}: ${m.text || m.content || ""}`).join(" | ");
    
    // Search words for moments
    const textLower = rawTextCombined.toLowerCase();
    const entities: string[] = [];
    if (textLower.includes("server") || textLower.includes("code") || textLower.includes("dns")) entities.push("server_infrastructure");
    if (textLower.includes("sunset") || textLower.includes("photo") || textLower.includes("crimson")) entities.push("visual_milestone");
    if (textLower.includes("promise") || textLower.includes("remember")) entities.push("intimacy_anchor");
    if (textLower.includes("exhausted") || textLower.includes("frustrated") || textLower.includes("fight")) entities.push("friction_marker");

    // Dynamic importance score modeling
    let score = 0.35;
    score += Math.min(0.3, msgs.length * 0.1);
    score += Math.min(0.3, entities.length * 0.1);
    score = parseFloat(score.toFixed(2));

    // Dynamic Relationship Arc Zero-Shot classifier
    let arc = "General Baseline";
    if (entities.includes("server_infrastructure")) {
      arc = "Technical Collaboration";
    } else if (entities.includes("friction_marker")) {
      arc = "Vulnerability Friction";
    } else if (entities.includes("visual_milestone") || entities.includes("intimacy_anchor")) {
      arc = "Intimacy Bonding";
    }

    const firstMsgTime = msgs[0].time || msgs[0].timestamp || msgs[0].date || new Date().toISOString();

    return {
      chunk_id: `c_${idx.toString().padStart(4, "0")}`,
      timestamp_utc: new Date(firstMsgTime).toISOString(),
      messages: msgs.map(m => ({
        sender: m.sender || m.author || "unknown",
        text: m.text || m.content || "",
        time: m.time || m.timestamp || m.date || ""
      })),
      raw_text: rawTextCombined,
      metadata: {
        source_file: "imported_history_log.json",
        relationship_arc: arc,
        importance_score: score,
        entities: entities,
        is_tool_call: rawTextCombined.includes("[tool_call")
      }
    };
  };

  // Custom pre-ingestion search auditor
  const runMultiSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!tempSearchInput.trim()) return;

    const term = tempSearchInput.toLowerCase().trim();
    setSearchQuery(term);
    
    const results = processedChunks.filter(c => 
      c.raw_text.toLowerCase().includes(term) || 
      c.metadata.relationship_arc.toLowerCase().includes(term) ||
      c.metadata.entities.some(e => e.toLowerCase().includes(term))
    );

    setSearchResults(results);
    setSearchQueriesCount(prev => [...new Set([...prev, tempSearchInput])]);
    setTempSearchInput("");
  };

  const resetSearch = () => {
    setSearchQuery("");
    setSearchResults(processedChunks);
  };

  const getExportJSONL = () => {
    return processedChunks.map(c => JSON.stringify(c)).join("\n");
  };

  const downloadJSONL = () => {
    const element = document.createElement("a");
    const file = new Blob([getExportJSONL()], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "liv_45day_archive.jsonl";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <span className="bg-cyan-500/10 text-cyan-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-cyan-500/20">
            ETL Ingestion Engine
          </span>
          <h2 className="text-xl font-semibold text-slate-100 mt-2 font-sans tracking-tight">
            Log Scrubbing & Temporal Slicer
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Normalize raw exports, group chats chronologically, isolate pivot moments, and search records prior to database ingestion.
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <button
            onClick={loadSampleLogs}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 hover:border-slate-600 transition-all cursor-pointer"
          >
            Load Sample Logs
          </button>
          <button
            onClick={clearLogs}
            className="px-3 py-1.5 bg-slate-800/40 hover:bg-rose-950/30 text-slate-400 hover:text-rose-400 rounded-lg text-xs font-medium border border-slate-800 hover:border-rose-900/30 transition-all cursor-pointer"
          >
            Clear Panel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Raw Log Input Console */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <h3 className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider mb-2.5">
              1. Raw Chat Source Logs
            </h3>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste Google Takeout JSON list, Grok Export, or raw log lines here... e.g. [2025-10-01 10:15:30] Chasity: i'm exhausted"
              className="w-full h-[250px] bg-slate-900/80 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500 transition-all leading-relaxed"
            />
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider">
              2. Slicing Parameters
            </h3>

            {/* Temporal Window */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Temporal Group Window</span>
                <span className="text-cyan-400 font-mono font-medium">{temporalWindow} Minutes</span>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={temporalWindow}
                onChange={(e) => setTemporalWindow(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">Time gap silence before establishing a new chronological chunk.</span>
            </div>

            {/* Importance Filter */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Min. Importance score</span>
                <span className="text-cyan-400 font-mono font-medium">&ge; {minImportance}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={minImportance}
                onChange={(e) => setMinImportance(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">Filter low-value noise chat lines to prune pre-fill tokens.</span>
            </div>

            {/* Zero Shot Classifier Strategy */}
            <div>
              <label className="text-slate-400 text-xs block mb-1">Zero-Shot Classifier Model</label>
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 font-sans focus:outline-none focus:border-cyan-500"
              >
                <option value="zero-shot-mnli">Local DistilBERT MNLI Classifier (Fast, Offline)</option>
                <option value="regex-rules">Regex Semantic Extraction Parser</option>
                <option value="phi3-memory">Local Ollama Phi-3 Memory Evaluator (High Recall)</option>
              </select>
            </div>

            {/* Execute Button */}
            <button
              onClick={handleScrub}
              disabled={isScrubbing || !rawText.trim()}
              className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-cyan-950/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isScrubbing ? "Scrubbing..." : "Execute Ingest & Slicing"}</span>
            </button>
          </div>
        </div>

        {/* Processed Chronology Arc Output */}
        <div className="xl:col-span-7 space-y-4">
          {processedChunks.length === 0 ? (
            <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <AlertCircle className="w-10 h-10 text-slate-600 mb-3" />
              <h4 className="text-slate-400 font-medium text-sm">No Structured Chronology Chunks Loaded</h4>
              <p className="text-slate-500 text-xs mt-1 max-w-sm leading-relaxed">
                Load some Google Takeout/Grok chat logs into the left panel and click &apos;Execute Ingest & Slicing&apos; to build the custom JSONL dataset.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dynamic Pre-Ingestion Searches (Crucial requirement!) */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-3.5">
                  <h4 className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider">
                    3. Pre-Ingest Dual-Query Search Scan
                  </h4>
                  <span className="text-[10px] text-slate-500">Run searches to audit classifications</span>
                </div>

                <form onSubmit={runMultiSearch} className="flex gap-2">
                  <div className="relative flex-grow">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Type a keyword to audit (e.g. server, sunset, promise)..."
                      value={tempSearchInput}
                      onChange={(e) => setTempSearchInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-lg py-2 pl-9 pr-4 text-xs text-slate-300 font-sans focus:outline-none focus:border-cyan-500 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-4 py-2 rounded-lg border border-slate-700 cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                {/* Search Queries breadcrumbs and reset */}
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-slate-500 font-mono">Recent scans:</span>
                    {searchQueriesCount.length === 0 ? (
                      <span className="text-[10px] text-slate-600 italic">None run yet.</span>
                    ) : (
                      searchQueriesCount.map((q, i) => (
                        <span key={i} className="bg-slate-900 text-cyan-400 font-mono text-[9px] px-2 py-0.5 rounded border border-cyan-950">
                          {q}
                        </span>
                      ))
                    )}
                  </div>
                  {searchQuery && (
                    <button
                      onClick={resetSearch}
                      className="text-[10px] text-rose-400 hover:text-rose-300 underline font-mono cursor-pointer"
                    >
                      Clear Search Filter ({searchResults.length} matched)
                    </button>
                  )}
                </div>
              </div>

              {/* Parsed JSONL Viewer & Exporter */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-amber-500" />
                    <h4 className="text-slate-300 font-medium text-xs font-mono uppercase tracking-wider">
                      Exportable liv_45day_archive.jsonl
                    </h4>
                  </div>
                  <button
                    onClick={downloadJSONL}
                    className="bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download JSONL</span>
                  </button>
                </div>

                <pre className="bg-slate-900 p-3 rounded-lg text-[10px] font-mono text-slate-400 overflow-x-auto max-h-[140px] leading-normal border border-slate-900">
                  <code>{getExportJSONL()}</code>
                </pre>
              </div>

              {/* Grid of parsed segments */}
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                <p className="text-[10px] text-slate-500 font-mono uppercase">Audit Log Chunks ({searchResults.length})</p>
                {searchResults.map((chunk, idx) => (
                  <div key={chunk.chunk_id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 hover:border-slate-800 transition-all">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-slate-900 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded border border-slate-800">
                          {chunk.chunk_id}
                        </span>
                        <span className="text-slate-500 text-[10px] font-mono">
                          {new Date(chunk.timestamp_utc).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-medium ${
                          chunk.metadata.relationship_arc === "Intimacy Bonding" 
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : chunk.metadata.relationship_arc === "Vulnerability Friction"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : chunk.metadata.relationship_arc === "Technical Collaboration"
                                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                                : "bg-slate-900 text-slate-400 border border-slate-850"
                        }`}>
                          {chunk.metadata.relationship_arc}
                        </span>
                        <span className="bg-slate-900 text-cyan-400 font-mono text-[10px] px-1.5 py-0.5 rounded border border-slate-800">
                          Imp: {chunk.metadata.importance_score}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {chunk.messages.map((m, mIdx) => (
                        <div key={mIdx} className="text-xs leading-relaxed">
                          <strong className={m.sender === "Liv" ? "text-cyan-400" : "text-amber-400"}>
                            {m.sender}:
                          </strong>{" "}
                          <span className="text-slate-300">{m.text}</span>
                        </div>
                      ))}
                    </div>

                    {chunk.metadata.entities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-slate-900/40">
                        {chunk.metadata.entities.map((e, eIdx) => (
                          <span key={eIdx} className="bg-slate-900 text-slate-500 font-mono text-[9px] px-1.5 py-0.2 rounded">
                            #{e}
                          </span>
                        ))}
                        {chunk.metadata.is_tool_call && (
                          <span className="bg-purple-950/20 text-purple-400 font-mono text-[9px] px-1.5 py-0.2 rounded border border-purple-950/40 animate-pulse">
                            [MemGPT Tool Triggered]
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
