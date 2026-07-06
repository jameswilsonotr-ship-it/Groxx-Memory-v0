import { useState, useEffect } from "react";
import { SimulationParams, SimulationResult } from "../types";
import { Activity, Zap, Check, ShieldAlert, Cpu, AlertTriangle, Play, RefreshCw } from "lucide-react";

export default function LatencySimulator() {
  const [params, setParams] = useState<SimulationParams>({
    startSecs: 0.2,
    stopSecs: 0.5,
    keepAliveHours: 24,
    coreMemoryTokens: 800,
    useGroqHotPath: true,
    hardwareModel: "ThinkPad X1 Yoga (Iris Xe)",
    hasFillerAudio: true
  });

  const [result, setResult] = useState<SimulationResult>({
    vadReactionTimeMs: 200,
    sttProcessingMs: 150,
    llmTtftMs: 40,
    ttsGenerationMs: 60,
    exhaleShimOffsetMs: 380,
    totalPerceivedLatencyMs: 70,
    failoverProbability: 5,
    adhdToleranceScore: 92,
    statusMessage: "System running under hyper-responsive constraints."
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [testLog, setTestLog] = useState<string[]>([]);

  useEffect(() => {
    // Math to model the actual latency pipeline based on the audit guidelines
    const vad = Math.round(params.startSecs * 1000);
    const stt = params.hardwareModel === "ThinkPad X1 Yoga (Iris Xe)" ? 180 : 80;
    
    // LLM TTFT calculations
    let llm = 0;
    if (params.useGroqHotPath) {
      llm = Math.round(35 + (params.coreMemoryTokens * 0.01)); // Groq fast path
    } else {
      // Local Ollama
      const baseCpu = 1100; // ms for gemma2 9b on Iris Xe iGPU/CPU
      const memoryBloat = Math.round(params.coreMemoryTokens * 0.45); // ms
      llm = baseCpu + memoryBloat;

      // Model swap penalty if keep alive is disabled or low
      if (params.keepAliveHours < 1) {
        llm += 8500; // 8.5s spin-up delay!
      }
    }

    // TTS calculations
    const tts = params.useGroqHotPath ? 60 : 350; // Cartesia vs Local Engine

    // Exhale Shim masking effect
    let perceived = vad + stt + llm + tts;
    let offset = 0;
    if (params.hasFillerAudio) {
      // Filler audio starts playing ~10ms after turn-stop, masking the LLM/TTS generation
      // Perceived latency becomes just VAD + STT + slight audio startup overhead
      offset = Math.min(450, llm + tts - 40);
      perceived = Math.max(80, perceived - offset);
    }

    // Failover probability based on KeepAlive and Local vs Cloud settings
    let failover = 2;
    if (!params.useGroqHotPath) {
      failover = params.keepAliveHours < 1 ? 75 : 15;
    }

    // ADHD tolerance scoring (higher stop_secs yields high overlap tolerance, but slower turns.
    // However, very low stop_secs (<0.3) can clip speech, causing frustration).
    let adhdScore = 90;
    if (params.stopSecs < 0.3) {
      adhdScore = 40; // High speech cut-off frustration
    } else if (params.stopSecs > 0.8) {
      adhdScore = 65; // Slow laggy turn transitions
    } else {
      // Sweet spot is 0.4s to 0.6s
      adhdScore = Math.round(100 - Math.abs(params.stopSecs - 0.5) * 120);
    }

    let status = "Optimal configuration locked.";
    if (params.keepAliveHours < 1 && !params.useGroqHotPath) {
      status = "CRITICAL COLD START DANGER. First turn will exceed 10 seconds.";
    } else if (perceived > 1500) {
      status = "HIGH LATENCY DRIFT. User is likely to talk over the agent.";
    } else if (adhdScore < 60) {
      status = "ADHD TOLERANCE WARNING. Speech-cut-offs will degrade coherence.";
    } else if (params.hasFillerAudio) {
      status = "Exhale Shim Active: Latency successfully masked down to sub-500ms.";
    }

    setResult({
      vadReactionTimeMs: vad,
      sttProcessingMs: stt,
      llmTtftMs: llm,
      ttsGenerationMs: tts,
      exhaleShimOffsetMs: offset,
      totalPerceivedLatencyMs: perceived,
      failoverProbability: failover,
      adhdToleranceScore: adhdScore,
      statusMessage: status
    });
  }, [params]);

  const runLiveTest = () => {
    setIsPlaying(true);
    setTestLog([]);
    const logs = [
      `[VAD] User speaking detected... VAD Delay: ${result.vadReactionTimeMs}ms`,
      `[VAD] Silence detected (Stop hold: ${params.stopSecs}s)`,
      params.hasFillerAudio 
        ? `[SHIM] Injected exhale_16k.wav filler within 10ms of speech end. Playing sigh...`
        : `[WARNING] No filler audio. User waiting in dead silence...`,
      `[STT] Faster-Whisper transcripts resolved: "Let's check the database logs" (${result.sttProcessingMs}ms)`,
      `[LLM] Query routed to ${params.useGroqHotPath ? "Groq (Cloud)" : "Local Letta (Ollama)"}. TTFT: ${result.llmTtftMs}ms`,
      `[TTS] Speech stream generated. Synthesis time: ${result.ttsGenerationMs}ms`,
      params.hasFillerAudio 
        ? `[PERCEIVED] Voice overlap achieved! Latency masked by ${result.exhaleShimOffsetMs}ms. Perceived gap: ${result.totalPerceivedLatencyMs}ms`
        : `[PERCEIVED] Raw vocal latency experienced: ${result.totalPerceivedLatencyMs}ms`
    ];

    let current = 0;
    const interval = setInterval(() => {
      if (current < logs.length) {
        setTestLog((prev) => [...prev, logs[current]]);
        current++;
      } else {
        clearInterval(interval);
        setIsPlaying(false);
      }
    }, 450);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
        <div>
          <span className="bg-amber-500/10 text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-500/20">
            Performance Engine
          </span>
          <h2 className="text-xl font-semibold text-slate-100 mt-2 font-sans tracking-tight">
            ADHD & Latency Modeler
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Simulate visual and audio delays based on the ThinkPad hardware configuration parameters.
          </p>
        </div>
        <button
          onClick={runLiveTest}
          disabled={isPlaying}
          className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-950/20"
        >
          {isPlaying ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Simulating...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>Test Speech Turn</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders and Toggles Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-4">
            <h3 className="text-slate-300 font-medium text-xs font-mono tracking-wide uppercase">
              Speech Detection Thresholds
            </h3>

            {/* VAD start_secs slider */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">VAD Attack (start_secs)</span>
                <span className="text-amber-400 font-mono font-medium">{params.startSecs}s</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={params.startSecs}
                onChange={(e) => setParams({ ...params, startSecs: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">Speed to detect user speech onset.</span>
            </div>

            {/* VAD stop_secs slider */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">VAD Release (stop_secs)</span>
                <span className="text-amber-400 font-mono font-medium">{params.stopSecs}s</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="1.5"
                step="0.05"
                value={params.stopSecs}
                onChange={(e) => setParams({ ...params, stopSecs: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">ADHD tolerance hold duration before speaking starts.</span>
            </div>
          </div>

          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-4">
            <h3 className="text-slate-300 font-medium text-xs font-mono tracking-wide uppercase">
              Memory & Inference Layout
            </h3>

            {/* Ollama Keep Alive */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Model Keep-Alive</span>
                <span className="text-cyan-400 font-mono font-medium">
                  {params.keepAliveHours === 0 ? "Disabled (0h)" : `${params.keepAliveHours} Hours`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={params.keepAliveHours}
                onChange={(e) => setParams({ ...params, keepAliveHours: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">Prevents Ollama model RAM release and cold spinup lag.</span>
            </div>

            {/* Core Memory Budget */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Core Memory Size</span>
                <span className="text-cyan-400 font-mono font-medium">{params.coreMemoryTokens} tokens</span>
              </div>
              <input
                type="range"
                min="100"
                max="3000"
                step="50"
                value={params.coreMemoryTokens}
                onChange={(e) => setParams({ ...params, coreMemoryTokens: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">Working block context size. Adds CPU pre-fill scaling delay.</span>
            </div>
          </div>

          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-3">
            <h3 className="text-slate-300 font-medium text-xs font-mono tracking-wide uppercase">
              Acceleration Swapping
            </h3>

            {/* Groq Cloud Hotpath */}
            <div className="flex items-center justify-between py-1">
              <div>
                <span className="text-slate-300 text-xs font-medium block">Route cloud Hot-Path (Groq)</span>
                <span className="text-[10px] text-slate-500">Enable cloud LPU routing for low-latency dialogue responses.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={params.useGroqHotPath}
                  onChange={(e) => setParams({ ...params, useGroqHotPath: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>

            {/* Exhale Shim Activated */}
            <div className="flex items-center justify-between py-1 border-t border-slate-800/60 pt-2">
              <div>
                <span className="text-slate-300 text-xs font-medium block">Async Exhale Audio Shim</span>
                <span className="text-[10px] text-slate-500">Masks inference lag by feeding dynamic hum/breath WAV.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={params.hasFillerAudio}
                  onChange={(e) => setParams({ ...params, hasFillerAudio: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Latency Output and Terminal Monitor */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          {/* Visual Latency Gauges */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between h-full">
            <div>
              <h3 className="text-slate-400 font-medium text-xs font-mono tracking-wide uppercase mb-4 flex items-center justify-between">
                <span>Latency Chain Response</span>
                <span className="text-slate-500 font-sans normal-case">Target: &lt;500ms</span>
              </h3>

              {/* Total perceived latency highlight */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-800 text-center">
                  <span className="text-slate-500 text-[10px] font-mono block uppercase">Perceived Audio Gap</span>
                  <span className={`text-3xl font-mono font-bold block mt-1 ${
                    result.totalPerceivedLatencyMs < 300 
                      ? "text-emerald-400" 
                      : result.totalPerceivedLatencyMs < 600 
                        ? "text-amber-400" 
                        : "text-rose-500"
                  }`}>
                    {result.totalPerceivedLatencyMs}ms
                  </span>
                  <span className="text-slate-400 text-[10px] block mt-1">Real Response Gap</span>
                </div>

                <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-800 text-center">
                  <span className="text-slate-500 text-[10px] font-mono block uppercase">ADHD Tolerance Index</span>
                  <span className={`text-3xl font-mono font-bold block mt-1 ${
                    result.adhdToleranceScore > 80 
                      ? "text-emerald-400" 
                      : result.adhdToleranceScore > 60 
                        ? "text-amber-400" 
                        : "text-rose-500"
                  }`}>
                    {result.adhdToleranceScore}%
                  </span>
                  <span className="text-slate-400 text-[10px] block mt-1">Dialogue Alignment</span>
                </div>
              </div>

              {/* Individual segment progress bars */}
              <div className="space-y-3.5">
                {/* VAD Reaction */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 font-mono">1. VAD Speech Stop Wait</span>
                    <span className="text-slate-300 font-mono font-semibold">{result.vadReactionTimeMs}ms</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                    <div 
                      className="bg-amber-400 h-2 rounded transition-all duration-500"
                      style={{ width: `${Math.min(100, (result.vadReactionTimeMs / 1200) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* STT Processing */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 font-mono">2. STT Transcription (Whisper)</span>
                    <span className="text-slate-300 font-mono font-semibold">{result.sttProcessingMs}ms</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                    <div 
                      className="bg-cyan-500 h-2 rounded transition-all duration-500"
                      style={{ width: `${Math.min(100, (result.sttProcessingMs / 1200) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* LLM TTFT */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 font-mono">3. LLM TTFT ({params.useGroqHotPath ? "Groq" : "Ollama"})</span>
                    <span className="text-slate-300 font-mono font-semibold">{result.llmTtftMs}ms</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded overflow-hidden relative">
                    <div 
                      className={`h-2 rounded transition-all duration-500 ${result.llmTtftMs > 2000 ? "bg-rose-600" : "bg-purple-500"}`}
                      style={{ width: `${Math.min(100, (result.llmTtftMs / 1200) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* TTS Generation */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 font-mono">4. Vocal Audio Synthesis (TTS)</span>
                    <span className="text-slate-300 font-mono font-semibold">{result.ttsGenerationMs}ms</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                    <div 
                      className="bg-indigo-400 h-2 rounded transition-all duration-500"
                      style={{ width: `${Math.min(100, (result.ttsGenerationMs / 1200) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Offset/Shim indicator */}
                {params.hasFillerAudio && (
                  <div className="bg-emerald-950/20 text-emerald-400 text-xs px-3 py-2 rounded-lg border border-emerald-500/20 flex justify-between items-center mt-4">
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Exhale Latency Masking (Sigh filler active)</span>
                    </div>
                    <span className="font-mono font-semibold">-{result.exhaleShimOffsetMs}ms perceived</span>
                  </div>
                )}
              </div>
            </div>

            {/* Status notice */}
            <div className={`mt-5 p-3 rounded-lg flex items-center gap-2.5 text-xs ${
              result.totalPerceivedLatencyMs < 400 
                ? "bg-emerald-950/20 text-emerald-400 border border-emerald-500/10" 
                : result.totalPerceivedLatencyMs < 1000 
                  ? "bg-amber-950/20 text-amber-400 border border-amber-500/10" 
                  : "bg-rose-950/20 text-rose-400 border border-rose-500/10"
            }`}>
              {result.totalPerceivedLatencyMs < 400 ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : result.totalPerceivedLatencyMs < 1000 ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              )}
              <span className="font-sans leading-relaxed">{result.statusMessage}</span>
            </div>
          </div>

          {/* Test log terminal console */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 min-h-[140px] font-mono text-[11px] leading-relaxed relative flex flex-col justify-between">
            <div className="text-slate-500 uppercase tracking-widest text-[10px] mb-2 border-b border-slate-900 pb-1.5 flex justify-between">
              <span>Speech Thread Diagnostic Output</span>
              <span className="animate-pulse flex items-center gap-1 text-emerald-400 text-[9px]">
                <Activity className="w-3 h-3" /> LIVE
              </span>
            </div>
            
            <div className="space-y-1.5 overflow-y-auto max-h-[160px] flex-grow font-mono text-slate-300">
              {testLog.length === 0 ? (
                <p className="text-slate-600 italic">No turn processed yet. Press &apos;Test Speech Turn&apos; above to fire VAD detection sequence.</p>
              ) : (
                testLog.map((log, index) => (
                  <p key={index} className={`${
                    log.includes("[VAD]") 
                      ? "text-slate-400" 
                      : log.includes("[SHIM]") 
                        ? "text-emerald-400 font-semibold" 
                        : log.includes("[WARNING]") 
                          ? "text-rose-400" 
                          : log.includes("[PERCEIVED]") 
                            ? "text-cyan-400 font-semibold border-t border-slate-900 pt-1 mt-1" 
                            : "text-slate-300"
                  }`}>
                    {log}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
