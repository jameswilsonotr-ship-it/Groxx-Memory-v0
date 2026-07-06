export interface Deliverable {
  id: string;
  title: string;
  subtitle: string;
  parts: {
    title: string;
    description: string;
    code: string;
    language: string;
  }[];
}

export interface ResourceLink {
  title: string;
  url: string;
  category: "Core" | "Voice" | "Memory" | "Inference" | "Ingestion";
  description: string;
  keyVal: string;
}

export interface RawLogLine {
  id: string;
  timestamp: string;
  sender: string;
  text: string;
}

export interface ProcessedChunk {
  chunk_id: string;
  timestamp_utc: string;
  messages: { sender: string; text: string; time: string }[];
  raw_text: string;
  metadata: {
    source_file: string;
    relationship_arc: string;
    importance_score: number;
    entities: string[];
    is_tool_call: boolean;
  };
}

export interface SimulationParams {
  startSecs: number; // VAD start delay
  stopSecs: number;  // VAD stop delay (ADHD tolerance)
  keepAliveHours: number; // Ollama keep-alive setting
  coreMemoryTokens: number; // Letta active working memory
  useGroqHotPath: boolean; // Route through Groq Cloud or local Ollama
  hardwareModel: "ThinkPad X1 Yoga (Iris Xe)" | "External GPU Cluster" | "Jetson Orin Edge";
  hasFillerAudio: boolean; // Async Exhale Shim activated
}

export interface SimulationResult {
  vadReactionTimeMs: number;
  sttProcessingMs: number;
  llmTtftMs: number;
  ttsGenerationMs: number;
  exhaleShimOffsetMs: number;
  totalPerceivedLatencyMs: number;
  failoverProbability: number;
  adhdToleranceScore: number; // percentage (higher is better)
  statusMessage: string;
}
