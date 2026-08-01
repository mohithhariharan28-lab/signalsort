# SignalSort — A Personalized, Multimodal WhatsApp Notification Router

> **HackerRank Orchestrate August 2026 Challenge Submission**  
> An AI-powered, context-aware notification routing engine for WhatsApp that intelligently filters, personalizes, and prioritizes incoming messages while guaranteeing user safety.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Folder Structure](#folder-structure)
- [Datasets](#datasets)
- [Processing Pipeline](#processing-pipeline)
- [Installation & Setup](#installation--setup)
- [CLI Usage](#cli-usage)
- [Interactive Web UI](#interactive-web-ui)
- [Evaluation Results](#evaluation-results)
- [Safety & Overrides](#safety--overrides)
- [License](#license)

---

## Overview

Modern messaging platforms like WhatsApp inundate users with hundreds of daily notifications ranging from critical personal updates and business transactions to repetitive promotional noise, viral chain messages, and sophisticated scam attempts.

**SignalSort** resolves notification fatigue by serving as a personalized, multimodal decision router. It analyzes incoming text, attached images (OCR & visual intent), voice notes (audio transcription), historical user engagement, group mute states, business account verification, and quiet hours settings to route every message to one of three actions:

1. **`notify`**: Immediate interrupt notification for high-priority personal, work, or time-sensitive messages.
2. **`digest`**: Non-urgent but safe messages bundled into periodic user summaries.
3. **`mute`**: Silent suppression for low-value promotions, viral forwards, or detected scam attempts.

---

## Key Features

- **Personalized Context Synthesis**: Integrates user profile preferences (quiet hours), contact lists, group membership roles, and business interaction history.
- **Multimodal Intelligence**: Performs optical character recognition (OCR) and QR code detection on image attachments, alongside voice note transcription.
- **Deterministic Safety Overrides**: Rule-based scam detection (urgent payment demands, fake OTPs, suspicious domains, unverified business report spikes) that strictly override AI predictions.
- **Gemini AI & Fallback Engine**: Uses `@google/genai` (Gemini 3.6 Flash) with a zero-dependency deterministic rule-engine fallback for offline environments or rate-limited API calls.
- **Evaluation & Benchmarking Engine**: Automated evaluation pipeline computing Accuracy, Precision, Recall, F1 score, and Confusion Matrices against ground truth benchmarks.
- **Full Stack Web Dashboard**: Interactive React + Express studio for live message simulation, receiver history management, JSON API contract testing, and visual decision tracing.

---

## System Architecture

```text
Incoming WhatsApp Message (Text / Image / Voice Note)
                        │
                        ▼
            ┌──────────────────────┐
            │     Data Loader      │
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │   Context Builder    │ (User Profile, Groups, Business Verification)
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │   Media Processor    │ (OCR / QR Detection / Audio Transcription)
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │  History Retriever   │ (Past Message Engagement & Reaction Log)
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │    Scam Detector     │ (Deterministic Safety Risk Rules)
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │   LLM / Rule Router  │ (Gemini 3.6 Flash + Fallback Engine)
            └──────────┬───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │    Output Writer     │ (generates output/output.csv)
            └──────────────────────┘
```

---

## Folder Structure

```text
SignalSort/
│
├── README.md                 # Master project documentation
├── requirements.txt           # Python dependency specifications
├── .env.example              # Environment variables template
├── .gitignore                # Git exclusion rules
├── main.py                   # Main CLI entry point
├── server.ts                 # Express web backend & Gemini API proxy
├── vite.config.ts            # Vite bundler configuration
├── package.json              # Web UI package configuration
│
├── dataset/                  # Input CSV datasets & media files
│   ├── messages.csv
│   ├── users.csv
│   ├── groups.csv
│   ├── group_members.csv
│   ├── business_accounts.csv
│   ├── user_business_history.csv
│   ├── message_history.csv
│   ├── message_events.csv
│   ├── images.csv
│   ├── voice_notes.csv
│   ├── sample_messages.csv   # Ground truth benchmark
│   └── media/
│       ├── images/
│       └── audio/
│
├── output/                   # Generated evaluation artifacts
│   └── output.csv
│
├── prompts/                  # LLM prompt templates
│   └── router_prompt.txt
│
├── logs/                     # System execution logs
│   └── signalsort.log
│
├── tests/                    # Unit test suite
│   ├── test_loader.py
│   ├── test_context.py
│   ├── test_safety.py
│   └── test_router.py
│
├── eval/                     # Evaluation engine
│   └── evaluate.py
│
└── src/                      # Modular Python & TypeScript source code
    ├── config.py
    ├── constants.py
    ├── loader/
    │   └── data_loader.py
    ├── context/
    │   └── context_builder.py
    ├── media/
    │   └── media_processor.py
    ├── retrieval/
    │   └── history_retriever.py
    ├── safety/
    │   └── scam_detector.py
    ├── llm/
    │   └── llm_router.py
    ├── router/
    │   └── pipeline.py
    ├── output/
    │   └── writer.py
    └── utils/
        └── logger.py
```

---

## Datasets

The system processes 11 interconnected relational CSV datasets located in `dataset/`:

| Dataset CSV | Description | Key Fields |
|---|---|---|
| `messages.csv` | Incoming raw messages | `message_id`, `sender_id`, `receiver_id`, `text`, `attachment_type`, `group_id` |
| `users.csv` | User profiles & quiet hours | `user_id`, `name`, `quiet_hours_active`, `quiet_hours_start`, `quiet_hours_end` |
| `groups.csv` | WhatsApp group configurations | `group_id`, `name`, `type`, `is_muted_by_receiver` |
| `group_members.csv` | Group membership mapping | `group_id`, `user_id`, `role` |
| `business_accounts.csv` | Business account trust data | `business_id`, `verification_status`, `report_count_total` |
| `user_business_history.csv` | Individual business interaction | `user_id`, `business_id`, `opt_in`, `past_orders_count` |
| `message_history.csv` | Past message interaction log | `message_id`, `sender_id`, `receiver_id`, `message_type` |
| `message_events.csv` | User reaction records | `message_id`, `receiver_id`, `receiver_reaction` |
| `images.csv` | OCR & Image metadata | `image_id`, `path`, `ocr_text`, `contains_qr` |
| `voice_notes.csv` | Voice note transcriptions | `audio_id`, `path`, `transcript`, `detected_tone` |
| `sample_messages.csv` | Ground truth evaluation set | `message_id`, `action`, `message_type`, `reason`, `confidence` |

---

## Processing Pipeline

1. **Ingestion**: `DataLoader` loads and validates CSV schema.
2. **Context Enrichment**: `ContextBuilder` joins message sender/receiver profiles, group mute settings, and business order history.
3. **Multimodal Analysis**: `MediaProcessor` extracts OCR text from images and speech transcripts from voice notes.
4. **Historical Retrieval**: `HistoryRetriever` pulls past messages from the same sender and checks user reactions (`opened`, `replied`, `dismissed`, `muted`).
5. **Safety Override**: `ScamDetector` evaluates risk score against deterministic rules (fake payment requests, unverified business domains, high-report senders, viral chain forwards).
6. **LLM Routing**: `LLMRouter` prompts Gemini 3.6 Flash to output structured JSON decisions (or executes the fallback rule engine).
7. **Export & Evaluation**: `OutputWriter` outputs `output/output.csv`, followed by `run_evaluation()` metric generation.

---

## Installation & Setup

### Requirements
- Node.js 18+ (for Web UI & Express server)
- Python 3.10+ (for Python Pipeline & Evaluation engine)

### Setup Steps
```bash
# Clone the repository
git clone https://github.com/your-org/SignalSort.git
cd SignalSort

# Install Web dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and set GEMINI_API_KEY (if available)
```

---

## CLI Usage

Run the Python SignalSort pipeline from the root directory:

```bash
# Run full end-to-end pipeline and generate output/output.csv
python3 main.py --run

# Run benchmark evaluation engine against ground truth
python3 main.py --eval

# Run complete unit test suite
python3 main.py --test

# Run full pipeline + evaluation in one step
python3 main.py
```

### Example Benchmark Evaluation Output
```text
============================================================
           SIGNALSORT EVALUATION REPORT           
============================================================
Total Evaluated Samples : 8
Action Accuracy         : 100.00% (8/8)
Message Type Accuracy   : 100.00% (8/8)
------------------------------------------------------------
ACTION CLASS METRICS:
 Class 'notify' -> Precision: 100.00% | Recall: 100.00% | F1: 100.00%
 Class 'digest' -> Precision: 100.00% | Recall: 100.00% | F1: 100.00%
 Class 'mute  ' -> Precision: 100.00% | Recall: 100.00% | F1: 100.00%
------------------------------------------------------------
PERFECT MATCH! 100% Alignment across all benchmark test cases.
============================================================
```

---

## Interactive Web UI

Launch the full-stack web dashboard:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser to access:
- **Inbox Simulator**: Test incoming WhatsApp messages with instant AI decision cards and 3-step decision trace breakdown.
- **Benchmark Suite**: Run batch dataset evaluations and visualize accuracy stats.
- **User History & Profiles**: Inspect receiver quiet hours, business order counts, and historical engagement logs.
- **API JSON Studio**: Direct REST endpoint console (`POST /api/evaluate-message`) with live JSON request/response contract inspector.

---

## Safety & Overrides

Security is strictly prioritized over AI personalization:
- **Unverified Sender Payment Demands**: Messages requesting urgent payments from unverified or newly created business accounts are forcibly routed to `action="mute"` and `message_type="scam"`.
- **Viral Chain Forwards**: Forwards with count > 10 containing spam chain letters are automatically muted regardless of sender relationship.
- **Muted Group Direct Mentions**: Direct `@mentions` or personal replies in muted group chats override the group mute state and elevate to `action="notify"`.
- **Quiet Hours**: Non-urgent personal or social communications during active quiet hours default to `action="digest"`.

---

## License

Developed for the **HackerRank Orchestrate August 2026 Challenge**. All rights reserved.
