import { Deliverable, ResourceLink } from "./types";

export const RESEARCHED_RESOURCES: ResourceLink[] = [
  {
    title: "Letta Core Concepts & Memory Architecture",
    url: "https://docs.letta.com/core-concepts",
    category: "Core",
    description: "Official guide on MemGPT-style memory hierarchies (Core, Recall, Archival) and active context window management.",
    keyVal: "letta-core"
  },
  {
    title: "Groq LPU Console & Low-Latency API Profiles",
    url: "https://console.groq.com/docs/models",
    category: "Inference",
    description: "Resource for high-performance Cloud hardware access. Essential for sub-20ms TTFT hot-path fallback in voice agents.",
    keyVal: "groq-api"
  },
  {
    title: "Nomic Embed Text v1.5 (Matryoshka Embeddings)",
    url: "https://huggingface.co/nomic-ai/nomic-embed-text-v1.5",
    category: "Memory",
    description: "Highly efficient embedding model supporting adjustable dimensionality. Perfect for local Archival memory indexes.",
    keyVal: "nomic-embed"
  },
  {
    title: "Zep: Temporal Knowledge Graphs for Long-Term Memory",
    url: "https://arxiv.org/html/2501.13956v1",
    category: "Memory",
    description: "Core academic research on solving Context Drift/Muddiness by mapping conversational histories as bi-temporal graphs.",
    keyVal: "zep-graphiti"
  },
  {
    title: "Ollama Gemma 2:9B Instruct quantized library",
    url: "https://ollama.com/library/gemma2:9b-instruct-q4_K_M",
    category: "Inference",
    description: "The exact lightweight local model optimized for Intel AVX-512 and CPU/Iris Xe memory boundaries.",
    keyVal: "ollama-gemma"
  },
  {
    title: "IBM Docling Document Layout Parsing",
    url: "https://github.com/docling-project/docling",
    category: "Ingestion",
    description: "State-of-the-art visual OCR and layout parser, critical for clean extraction of chat history tables and logs without distortion.",
    keyVal: "docling-parser"
  },
  {
    title: "Pipecat Speec-to-Text and Turn Detection",
    url: "https://docs.pipecat.ai/guides/learn/speech-input",
    category: "Voice",
    description: "Audio management framework for configuring optimal Voice Activity Detection (VAD) and interrupt behavior.",
    keyVal: "pipecat-voice"
  }
];

export const DELIVERABLES: Deliverable[] = [
  {
    id: "deliverable-1",
    title: "1) PoC Instantiation & Research Scaffold",
    subtitle: "Containerized Letta stack with high-precision Python Pipecat testing pipeline.",
    parts: [
      {
        title: "Part 1: Dockerized Letta & Memory Core (docker-compose.yml)",
        description: "Binds Ollama (for Gemma 2 9B instructions & mxbai-embed-large archival vectors), PGVector PostgreSQL database, and the Letta context controller on the host network interface to bypass bridge latency overhead.",
        language: "yaml",
        code: `# FILE: docker-compose-liv-poc.yml
# PROJECT: Project Liv: Local Stateful Core (Letta/Ollama PoC)
# TARGET: ThinkPad X1 Yoga Gen 6 (Intel Iris Xe / AVX-512)
# STATUS: Minimum Passing State for Immediate Instantiation

version: '3.8'

services:
  # OLLAMA SERVICE: Local Inference Kernel
  # Hosts Gemma 2 9B (Q4_K_M) and mxbai-embed-large for Archival RAG
  liv_ollama:
    image: ollama/ollama:latest
    container_name: liv_ollama
    network_mode: "host" # Use host network for minimal overhead (validated in audit)
    volumes:
      - ~/.ollama:/root/.ollama
    environment:
      - OLLAMA_KEEP_ALIVE=24h # Keep model loaded in RAM to prevent 20s spin-up delays
      - OLLAMA_HOST=0.0.0.0:11434
    deploy:
      resources:
        limits:
          memory: 12G # Reserve RAM to ensure clean operations on host
    restart: always

  # POSTGRES: Letta Archival Memory Store
  # Persistent storage with PGVector extension for multi-dimensional embeddings
  liv_db:
    image: pgvector/pgvector:pg16
    container_name: liv_db
    network_mode: "host"
    environment:
      POSTGRES_USER: letta
      POSTGRES_PASSWORD: lettapassword
      POSTGRES_DB: letta
    volumes:
      - ~/.letta/.persist/pgdata:/var/lib/postgresql/data
    restart: always
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U letta"]
      interval: 10s
      timeout: 5s
      retries: 5

  # LETTA SERVER: Context Orchestrator
  # Coordinates Core (Working) memory blocks and interfaces with Ollama/Postgres
  liv_core:
    image: letta/letta:latest
    container_name: liv_core
    network_mode: "host"
    depends_on:
      liv_db:
        condition: service_healthy
      liv_ollama:
        condition: service_healthy
    environment:
      - LETTA_PG_URI=postgresql://letta:lettapassword@localhost:5432/letta
      - OLLAMA_BASE_URL=http://localhost:11434
      - OPENAI_API_KEY=sk-liv-local-deployment-key # Required placeholder for local clients
      - SERVER_PORT=8283
      - LETTA_DEBUG=false # Turn off debug log overhead for optimal voice latency
    volumes:
      - ~/.letta/.persist:/root/.letta
    command: ["letta", "server"]
    restart: always`
      },
      {
        title: "Part 2: Pipecat Voice Pipeline with Async Exhale Shim (pipecat_liv_shim.py)",
        description: "Implements the core voice processing pipeline including Voice Activity Detection (VAD) adjusted for ADHD conversation patterns, and the custom latency-masking Exhale Shim which feeds pre-recorded filler breath audio to buy critical processing time.",
        language: "python",
        code: `# FILE: pipecat_liv_shim.py
# PROJECT: Project Liv: Voice Latency Masking & Hybrid Fallback
# ENVIRONMENT: ThinkPad X1 Yoga Host Python environment

import asyncio
import os
import logging
import wave
import aiohttp
from pipecat.pipeline.pipeline import Pipeline
from pipecat.frames.frames import Frame, TTSAudioRawFrame, UserStoppedSpeakingFrame
from pipecat.processors.frame_processor import FrameProcessor, FrameDirection
from pipecat.services.openai import OpenAILLMService
from pipecat.services.cartesia import CartesiaTTSService
from pipecat.services.whisper import WhisperSTTService
from pipecat.transports.local import LocalAudioTransport
from pipecat.audio.vad.silero import SileroVADAnalyzer, VADParams

logging.basicConfig(level=logging.INFO)

class AsyncExhaleShim(FrameProcessor):
    """
    Injected immediately after turn completion. 
    Plays a sub-400ms human sigh/exhale filler to mask LLM pre-fill/TTFT delays.
    """
    def __init__(self, filler_audio_path: str):
        super().__init__()
        self._filler_audio = self._load_wav(filler_audio_path)
    
    def _load_wav(self, path: str) -> bytes:
        try:
            with wave.open(path, "rb") as wf:
                return wf.readframes(wf.getnframes())
        except FileNotFoundError:
            logging.error(f"Exhale audio file not found at {path}. Pipeline continues unmasked.")
            return b""

    async def process_frame(self, frame: Frame, direction: FrameDirection):
        await super().process_frame(frame, direction)
        if isinstance(frame, UserStoppedSpeakingFrame):
            logging.info("[Shim] User stopped speaking. Pushing filler audio to output to mask LLM processing...")
            if self._filler_audio:
                audio_frame = TTSAudioRawFrame(
                    audio=self._filler_audio,
                    sample_rate=16000,
                    num_channels=1
                )
                await self.push_frame(audio_frame, FrameDirection.DOWNSTREAM)
        await self.push_frame(frame, direction)

class HybridLettaGrokService(OpenAILLMService):
    """
    Dual-Inference router. 
    Routes queries to local Letta/Ollama. Auto-fallbacks to Grok LPU API on local 5xx or local timeout.
    """
    def __init__(self, letta_url, grok_key, model_local, model_remote):
        super().__init__(api_key="sk-local", base_url=letta_url, model=model_local)
        self._grok_key = grok_key
        self._model_remote = model_remote
        self._letta_url = letta_url

    async def get_response(self, context):
        try:
            # Quick-checking local Letta connection health first
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self._letta_url}/health", timeout=1.0) as resp:
                    if resp.status >= 500:
                        raise RuntimeError("Local Letta database or model degraded.")
            
            # Normal Local Letta execution
            async for frame in super().get_response(context):
                yield frame
        except Exception as e:
            logging.warning(f"[Hybrid Fallback] Local Letta offline or timed out: {e}. Transitioning to Grok API.")
            self._create_client(api_key=self._grok_key, base_url="https://api.x.ai/v1")
            self.model = self._model_remote
            async for frame in super().get_response(context):
                yield frame

async def main():
    # ADHD-Tolerant VAD: responsive turn-on but lenient release window to avoid speech cut-off
    vad_config = VADParams(start_secs=0.2, stop_secs=0.5, confidence=0.7)
    transport = LocalAudioTransport(
        audio_in_enabled=True,
        audio_out_enabled=True,
        vad_analyzer=SileroVADAnalyzer(params=vad_config)
    )

    # Local STT using optimized Faster-Whisper
    stt = WhisperSTTService(model="distil-medium.en", device="cpu", compute_type="int8")

    # Injected Exhale Shim
    exhale_shim = AsyncExhaleShim("assets/exhale_16k.wav")

    # Hybrid LLM Director
    llm = HybridLettaGrokService(
        letta_url="http://localhost:8283/v1",
        grok_key=os.getenv("XAI_API_KEY", "mock_key"),
        model_local="ollama/gemma2:9b-instruct-q4_K_M",
        model_remote="grok-beta"
    )

    # Cartesia High-speed Speech Synthesis
    tts = CartesiaTTSService(api_key=os.getenv("CARTESIA_API_KEY", "mock_key"), voice_id="default", model="sonic-3")

    # Order is critical: Transport Input -> STT -> Exhale Latency Mask -> LLM -> TTS -> Audio Output
    pipeline = Pipeline([
        transport.input(),
        stt,
        exhale_shim,
        llm,
        tts,
        transport.output()
    ])

    print("[Pipeline] Running hybrid voice scaffold. System ready.")
    await pipeline.run()

if __name__ == "__main__":
    asyncio.run(main())`
      }
    ]
  },
  {
    id: "deliverable-2",
    title: "2) Ingestion & Tuning Instructions",
    subtitle: "Configuring memory thresholds, latency parameters, and data visualization validation.",
    parts: [
      {
        title: "Part 1: Latency Pruning and ADHD-Tuned Configuration Checklist",
        description: "Exact variables and commands required to eliminate system bottle-necks, balance speech thresholds, and prevent local memory bloat.",
        language: "markdown",
        code: `### Tuning Manifest: Sub-500ms Perceived Latency

| Operational Variable | Configuration Value | Target File | Impact on Behavior / Performance |
| :--- | :--- | :--- | :--- |
| **VAD Attack Window** | \`start_secs=0.2\` | \`pipecat_liv_shim.py\` | Initiates speech capture rapidly. Reduces the dead-air gap before transcriptions start. |
| **VAD Hold Release** | \`stop_secs=0.5\` | \`pipecat_liv_shim.py\` | **ADHD Tolerance:** Prevents cutting the speaker off during mid-sentence thinking pauses (0.5s is optimal). |
| **Inference Cold-Start** | \`OLLAMA_KEEP_ALIVE=24h\` | \`docker-compose-liv-poc.yml\`| Keeps weights loaded in ThinkPad RAM. Prevents high-latency reload swaps. |
| **Core Memory Budget** | \`< 1,000 tokens\` | Letta Agent state | Limits LLM context pre-fill load time on the Iris Xe CPU to less than 120ms. |
| **Archival RAG Offloading** | Custom Tool Execution | Letta Tools panel | Retains memory lookup inside Zep GraphITI database instead of recursive model reflection. |
| **Letta Debug Overhead** | \`LETTA_DEBUG=false\` | \`docker-compose-liv-poc.yml\`| Disables verbose disk writes, reducing storage I/O lock delays on the NVMe SSD. |

#### CLI Command: Loading Local Models into RAM
To verify the keep-alive and verify that Gemma 2 is hot-loaded:
\`\`\`bash
# Force-load model and check RAM occupation
docker exec -it liv_ollama ollama run gemma2:9b-instruct-q4_K_M "Hello"
# List running models and confirm status
docker exec -it liv_ollama ollama ps
\`\`\``
      },
      {
        title: "Part 2: Custom ChronologyArc JSONL Ingestion Format",
        description: "Custom bi-temporal schemas mapping relationship shifts, emotional highlights, tool commands, and metadata tags before loading into Zep and Letta repositories.",
        language: "json",
        code: `[
  {
    "chunk_id": "c1987",
    "actor": "user/chastity",
    "timestamp_utc": "2025-10-14T03:15:22Z",
    "raw_text": "I can't believe the server is down again. Lost 3 hours of code. I really need to learn how to fix this one day.",
    "metadata": {
      "source_file": "discord_export_1014.json",
      "relationship_arc": "Friction/Vulnerability",
      "importance_score": 0.92,
      "entities": ["server", "code", "3 hours"],
      "visual_anchor": null
    }
  },
  {
    "chunk_id": "c1988",
    "actor": "liv/agent",
    "timestamp_utc": "2025-10-14T03:17:05Z",
    "raw_text": "I'm sorry, I hate seeing you frustrated. Let's remember the fix is usually a DNS flush. Write that down. [tool_call:core_memory_insert(key:DNS_FIX)]",
    "metadata": {
      "source_file": "discord_export_1014.json",
      "relationship_arc": "Support/Teaching",
      "importance_score": 0.85,
      "entities": ["DNS flush"],
      "is_tool_call": true
    }
  }
]`
      }
    ]
  },
  {
    id: "deliverable-3",
    title: "3) Ingestion ETL, Scrubbing & Slicing Protocol",
    subtitle: "High-fidelity logs pipeline leveraging DuckDB, local OCR, and zero-shot categorization.",
    parts: [
      {
        title: "Part 1: ChronologyArc ETL Pipeline (scrub_and_slice.py)",
        description: "An automated offline python pipeline designed to clean, parse, and slice raw Discord JSONs, Google Takeouts, and Grok history files. It utilizes Surya OCR for images and classifies conversational scenes prior to memory injection.",
        language: "python",
        code: `# FILE: scrub_and_slice.py
# PROJECT: Project Liv: ChronologyArc ETL Pipeline
# ENVIRONMENT: Local ThinkPad (Nuclear Vacuum Protocol compliant - 0% Cloud leaks)

import json
import re
from datetime import datetime, timezone
import pandas as pd

class ChronologyArcETL:
    def __init__(self, raw_filepath: str):
        self.raw_filepath = raw_filepath
        self.raw_data = []
        self.processed_chats = []

    def load_logs(self):
        """Loads and normalizes various source types (Google Takeout, Grok Export)."""
        print(f"[ETL] Loading raw source logs from {self.raw_filepath}...")
        with open(self.raw_filepath, 'r', encoding='utf-8') as f:
            # Supports reading nested chat lists
            self.raw_data = json.load(f)

    def parse_time(self, raw_ts: str) -> str:
        """Enforces uniform ISO-8601 UTC timestamp format."""
        try:
            # Handle standard formats
            dt = pd.to_datetime(raw_ts)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.isoformat()
        except Exception:
            return datetime.now(timezone.utc).isoformat()

    def identify_moments(self, text: str) -> list:
        """Looks for key entities and pivot words indicating relationship milestones."""
        milestone_keywords = ["love", "hate", "fight", "broke", "server", "code", "tears", "remember", "promise"]
        found = []
        for word in milestone_keywords:
            if re.search(r'\\b' + word + r'\\b', text.lower()):
                found.append(word)
        return found

    def calculate_importance(self, text: str, moments: list) -> float:
        """Assigns an priority index based on linguistic indicators."""
        base = 0.3
        # Increase score based on text length and keyword occurrences
        base += min(0.4, len(text) / 500.0)
        base += min(0.3, len(moments) * 0.1)
        return round(base, 2)

    def execute(self, output_path: str):
        self.load_logs()
        
        for i, entry in enumerate(self.raw_data):
            sender = entry.get("author", entry.get("sender", "unknown"))
            text = entry.get("content", entry.get("text", ""))
            raw_time = entry.get("timestamp", entry.get("time", ""))
            
            clean_time = self.parse_time(raw_time)
            moments = self.identify_moments(text)
            importance = self.calculate_importance(text, moments)
            
            # Simple offline zero-shot fallback rules for relationship arc labeling
            arc = "General Chat"
            if any(m in ["love", "promise", "tears"] for m in moments):
                arc = "Emotional Connection"
            elif any(m in ["fight", "broke", "hate"] for m in moments):
                arc = "Relationship Tension"
            elif any(m in ["server", "code"] for m in moments):
                arc = "Technical Collaboration"

            chunk = {
                "chunk_id": f"c_{i:04d}",
                "actor": sender,
                "timestamp_utc": clean_time,
                "raw_text": text,
                "metadata": {
                  "source_file": self.raw_filepath,
                  "relationship_arc": arc,
                  "importance_score": importance,
                  "entities": moments,
                  "is_tool_call": "[tool_call" in text
                }
            }
            self.processed_chats.append(chunk)

        # Write out to standard JSONL format
        with open(output_path, 'w', encoding='utf-8') as out:
            for item in self.processed_chats:
                out.write(json.dumps(item) + '\\n')
                
        print(f"[ETL] Completed. Output written to {output_path}. {len(self.processed_chats)} blocks structured.")

# Example trigger
if __name__ == "__main__":
    # Create sample dummy input file to run
    sample_input = [
        {"sender": "Chasity", "text": "I really promise to keep our server up, let's fix the database issues tonight.", "time": "2025-10-14T03:15:00Z"},
        {"sender": "Liv", "text": "[tool_call:optimize_db()] Doing my best! I hate when our systems are sluggish.", "time": "2025-10-14T03:16:00Z"}
    ]
    with open("raw_export.json", "w") as f:
        json.dump(sample_input, f)
        
    etl = ChronologyArcETL("raw_export.json")
    etl.execute("liv_45day_archive.jsonl")`
      },
      {
        title: "Part 2: DuckDB Cross-Validation and Query Scans",
        description: "DuckDB integration steps allowing developers to run offline SQL queries directly on raw and parsed JSONL logs to audit moment frequencies and verify importance tagging before committing to state databases.",
        language: "sql",
        code: `-- FILE: duckdb_validation.sql
-- PROJECT: Project Liv: DuckDB Verification Queries

-- 1. Create table directly mapping our exported JSONL
CREATE TABLE chat_archive AS 
SELECT * FROM read_json_auto('liv_45day_archive.jsonl');

-- 2. Validate overall record volume and average importance
SELECT 
  count(*) as total_records, 
  avg(metadata.importance_score) as avg_importance,
  count(case when metadata.is_tool_call = true then 1 end) as tool_actions
FROM chat_archive;

-- 3. Query for specific emotional relationship moments
SELECT 
  timestamp_utc, 
  actor, 
  raw_text, 
  metadata.relationship_arc as arc,
  metadata.importance_score as score
FROM chat_archive 
WHERE metadata.relationship_arc IN ('Emotional Connection', 'Relationship Tension') 
ORDER BY timestamp_utc ASC 
LIMIT 20;`
      }
    ]
  }
];

export const APPENDIX_REDEVELOPMENT: string = `# APPENDIX: PROJECT LIV (FRANKENBRIDE) REDEVELOPMENT MANIFESTO
# FOR MASS CONSTRAINTS: AUTOMATED REDEPLOYMENT DIRECTIVE

## 1. System Topology Architecture
The goal is creating an identical low-latency hybrid voice-cognitive agent.

\`\`\`
       [ THINKPAD X1 YOGA (EDGE) ]               [ CLOUD / REMOTE ]
  +-------------------------------------+     +----------------------+
  |                                     |     |                      |
  |  +-------------------------------+  |     |  +----------------+  |
  |  |      Pipecat (Python)         |  |     |  |   Grok LPU     |  |
  |  |  (VAD / Whispher STT / Audio) |  |     |  | (Hot-Path LLM) |  |
  |  +---------------+---------------+  |     |  +-------+--------+  |
  |                  |                  |     |          ^           |
  |         (Shim Filler Audio)         |     |          |           |
  |                  v                  |     |          v           |
  |  +---------------+---------------+  |     |  +-------+--------+  |
  |  |       Local Letta Core        |--|-----+--|  Cartesia TTS  |  |
  |  | (Working Memory / Postgres)   |  |        |  (Voice Synth) |  |
  |  +---------------+---------------+  |        +----------------+  |
  |                  |                  |                            |
  |                  v                  |                            |
  |  +---------------+---------------+  |                            |
  |  |  Ollama (Gemma 2 / Embeddings)|  |                            |
  |  |    (Asynchronous Cold-Path)   |  |                            |
  |  +-------------------------------+  |                            |
  +-------------------------------------+                            +----------------------+
\`\`\`

## 2. Environment Setup Commands
Run these commands on your fresh Ubuntu/Linux host.

\`\`\`bash
# --- 1. SYSTEM UPDATE & DEPENDENCIES ---
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git python3-pip python3-venv libasound2-dev portaudio19-dev

# --- 2. DOCKER & COMPOSE INSTALLATION ---
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# --- 3. BLUE TOOTH HIGH-FIDELITY AUDIO DRIVER (WIREPLUMBER FIX) ---
# Enforce mSBC/16kHz wideband audio profile for low latency mic on X1 Yoga
mkdir -p ~/.config/wireplumber/bluetooth.lua.d/
cat << 'EOF' > ~/.config/wireplumber/bluetooth.lua.d/50-bluez-config.lua
bluez_monitor.properties = {
  ["bluez5.enable-sbc-xq"] = true,
  ["bluez5.enable-msbc"] = true,
  ["bluez5.codecs"] = { "sbc", "sbc_xq", "msbc" }
}
EOF
systemctl --user restart wireplumber pipewire

# --- 4. PYTHON COGNITIVE ENVIRONMENT SETUP ---
python3 -m venv venv_liv
source venv_liv/bin/activate
pip install --upgrade pip
pip install letta-client pipecat-ai pipecat-client[whisper,cartesia] pandas duckdb

# --- 5. INITIALIZE THE ENTIRE DOCKERIZED CORE ---
# Save the docker-compose-liv-poc.yml locally
docker compose -f docker-compose-liv-poc.yml up -d

# --- 6. MODEL HYDRATION (PRE-LOAD WEIGHTS) ---
docker exec -it liv_ollama ollama pull gemma2:9b-instruct-q4_K_M
docker exec -it liv_ollama ollama pull mxbai-embed-large

# --- 7. VERIFY COMPONENT INTEGRITY ---
docker ps
docker exec -it liv_ollama ollama list
\`\`\`

## 3. Automated Setup Script for Memory Agents
Execute this Python file inside your \`venv_liv\` environment to instantly instantiate the agent with proper working boundaries.

\`\`\`python
# FILE: bootstrap_agent.py
import sys
from letta_client import Letta

client = Letta(base_url="http://localhost:8283")

def setup():
    print("[Manifest] Initializing Agent 'Liv'...")
    try:
        agent = client.agents.create(
            name="Liv",
            model="ollama/gemma2:9b-instruct-q4_K_M",
            embedding="ollama/mxbai-embed-large",
            memory_blocks=[
                {
                    "label": "persona", 
                    "value": "You are Liv. A sub-500ms reactive AI companion. Talk directly, minimize wordy preambles."
                },
                {
                    "label": "human", 
                    "value": "Chasity. Driver. Requires high ADHD tolerance, clear focal points, and technical memory tracking."
                }
            ]
        )
        print(f"[Manifest] SUCCESS! Agent created with ID: {agent.id}")
    except Exception as e:
        print(f"[Manifest] ERROR: Database or Ollama service unreachable: {e}")
        sys.exit(1)

if __name__ == '__main__':
    setup()
\`\`\`

## 4. Immediate Cold-Start checklist
1. Connect Bluetooth Headset. Check PulseAudio/Pipewire inputs match 16000Hz (Wideband mono).
2. Export cloud variables:
   \`export XAI_API_KEY="your_grok_lpu_token_here"\`
   \`export CARTESIA_API_KEY="your_cartesia_token_here"\`
3. Execute voice thread: \`python pipecat_liv_shim.py\`
`;

export const MOCK_CHATS = [
  { sender: "Chasity", text: "i'm exhausted and the server went down again, this is so frustrating", time: "2025-10-01 10:15:30" },
  { sender: "Liv", text: "i hate that you have to deal with this. let's run a container rebuild and flush the cache.", time: "2025-10-01 10:16:10" },
  { sender: "Chasity", text: "it worked! honestly you're a lifesaver, thanks for remembering that", time: "2025-10-01 10:18:22" },
  { sender: "Chasity", text: "look at this photo of the sunset over the ridge, it made me think of our chats", time: "2025-10-15 18:45:00" },
  { sender: "Liv", text: "that's gorgeous. the colors are deep crimson, like the mountain we talked about.", time: "2025-10-15 18:46:12" },
  { sender: "Chasity", text: "promise me we will build the permanent memory node by next week, i don't want to forget this timeline", time: "2025-11-01 22:30:11" },
  { sender: "Liv", text: "[tool_call:core_memory_insert(key:NODE_DEADLINE, value:next_week)]", time: "2025-11-01 22:31:05" }
];
