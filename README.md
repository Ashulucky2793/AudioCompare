# AudioCompare

A standalone audio comparison MVP built with React, NestJS, FastAPI, and FFmpeg.

## What it does
- Accepts two audio files (reference and candidate).
- Decodes common audio formats supported by FFmpeg.
- Reports duration, sample rate, channel count, peak level, RMS level, and silence ratio.
- Compares aligned mono audio using waveform correlation and average-spectrum cosine similarity.
- Displays audio players and a comparison summary.

**Important:** This is a technical signal-comparison tool, not speech recognition or semantic listening. It does not determine whether two speakers are the same, transcribe speech, assess music quality, or understand meaning. Correlation is sensitive to timing and alignment. The current MVP converts both files to mono 16 kHz for analysis.

## Architecture
- `apps/web`: React + Vite + TypeScript
- `services/api-gateway`: NestJS API, Swagger, request IDs, Pino logging
- `services/audio-engine`: FastAPI + NumPy + SciPy + FFmpeg
- `docker-compose.yml`: local orchestration

## Run with Docker (recommended)
Prerequisites: Docker Desktop with Compose.

From the project root:
```powershell
docker compose up --build
```

Open:
- UI: http://localhost:5173
- API Swagger: http://localhost:3000/api/docs
- API health: http://localhost:3000/api/v1/health/live
- Python engine docs: http://localhost:8000/docs

Stop:
```powershell
docker compose down
```

## Run without Docker on Windows
Use three terminals from the project root.

### 1. Audio engine
Install FFmpeg and ensure `ffmpeg` is on PATH, then:
```powershell
cd services/audio-engine
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. API gateway
```powershell
cd services/api-gateway
Copy-Item .env.example .env
npm install
npm run start:dev
```

### 3. Web UI
```powershell
cd apps/web
Copy-Item .env.example .env
npm install
npm run dev
```

## API contract
`POST /api/v1/comparisons/audio`

Multipart fields:
- `reference`: first audio file
- `candidate`: second audio file

Example response fields:
- `reference`, `candidate`: audio metadata
- `metrics.durationDifferenceSeconds`
- `metrics.waveformCorrelation`
- `metrics.spectralSimilarity`
- `metrics.rmsDifferenceDb`

## Test suggestions
1. Upload the same audio twice. Correlation and spectral similarity should be close to 1.
2. Upload the same recording with a different volume. Spectral similarity should remain high; waveform correlation should usually remain high.
3. Upload two unrelated recordings. Similarity should generally be lower.
4. Try MP3, WAV, and FLAC files supported by your local FFmpeg build.

## Limits and production hardening
- The gateway and engine currently keep uploads in memory; avoid large files.
- The API uses a configurable upload limit (default 50 MB per file).
- The comparison is not time-warped or speech/music aware.
- For production, add authentication, rate limits, object storage, async jobs, file scanning, retention controls, observability export, and explicit resource limits.
- Similarity metrics are indicators, not a universal quality score.

## Configuration
API gateway `.env`:
```env
PORT=3000
AUDIO_ENGINE_URL=http://localhost:8000
MAX_FILE_SIZE_MB=50
```
Web `.env`:
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```
Docker Compose overrides the engine URL to `http://audio-engine:8000`.
