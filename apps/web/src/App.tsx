import { useState } from 'react';
import axios from 'axios';

type Result = {
  reference: { filename: string; durationSeconds: number; sampleRateHz: number; analysisChannels: number; peakLevel: number; rmsLevel: number; silencePercent: number };
  candidate: { filename: string; durationSeconds: number; sampleRateHz: number; analysisChannels: number; peakLevel: number; rmsLevel: number; silencePercent: number };
  metrics: { durationDifferenceSeconds: number; waveformCorrelation: number | null; spectralSimilarity: number; rmsDifferenceDb: number | null; comparedDurationSeconds: number };
  notes: string[];
};

const api = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</div>;
}

export default function App() {
  const [reference, setReference] = useState<File | null>(null);
  const [candidate, setCandidate] = useState<File | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function compare() {
    if (!reference || !candidate) { setError('Choose both audio files first.'); return; }
    setBusy(true); setError(''); setResult(null);
    const body = new FormData();
    body.append('reference', reference); body.append('candidate', candidate);
    try {
      const response = await axios.post(`${api}/comparisons/audio`, body, { timeout: 150000 });
      setResult(response.data);
    } catch (e: any) {
      setError(e.response?.data?.message || e.response?.data?.detail || e.message || 'Comparison failed');
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <header><div className="mark">A</div><div><p className="eyebrow">SIGNAL ANALYSIS WORKSPACE</p><h1>AudioCompare</h1><p className="sub">Compare recordings. Understand the differences.</p></div></header>
    <section className="intro"><div><span className="pill">AUDIO • MVP</span><h2>One reference. One candidate.</h2><p>Compare duration, loudness, waveform correlation and frequency-spectrum similarity.</p></div></section>
    <section className="uploads">
      <label className="upload"><span className="number">01 / REFERENCE</span><strong>{reference?.name || 'Choose reference audio'}</strong><small>Original or baseline recording</small><input type="file" accept="audio/*,.wav,.mp3,.flac,.m4a,.aac,.ogg" onChange={e => setReference(e.target.files?.[0] || null)} /></label>
      <label className="upload"><span className="number">02 / CANDIDATE</span><strong>{candidate?.name || 'Choose candidate audio'}</strong><small>Recording to compare against the reference</small><input type="file" accept="audio/*,.wav,.mp3,.flac,.m4a,.aac,.ogg" onChange={e => setCandidate(e.target.files?.[0] || null)} /></label>
    </section>
    <div className="actions"><button onClick={compare} disabled={busy || !reference || !candidate}>{busy ? 'Analysing audio…' : 'Run comparison →'}</button><span>Maximum 50 MB per file</span></div>
    {error && <div className="error">{error}</div>}
    {result && <>
      <section className="results"><div className="section-head"><div><p className="eyebrow">COMPARISON REPORT</p><h2>Signal overview</h2></div><span className="pill success">ANALYSIS COMPLETE</span></div>
        <div className="metrics">
          <Metric label="Waveform correlation" value={result.metrics.waveformCorrelation === null ? 'N/A' : result.metrics.waveformCorrelation.toFixed(4)} hint="1.0 indicates strong aligned correlation" />
          <Metric label="Spectral similarity" value={result.metrics.spectralSimilarity.toFixed(4)} hint="Similarity of average frequency spectra" />
          <Metric label="Duration difference" value={`${result.metrics.durationDifferenceSeconds > 0 ? '+' : ''}${result.metrics.durationDifferenceSeconds}s`} hint="Candidate minus reference" />
          <Metric label="RMS difference" value={result.metrics.rmsDifferenceDb === null ? 'N/A' : `${result.metrics.rmsDifferenceDb > 0 ? '+' : ''}${result.metrics.rmsDifferenceDb} dB`} hint="Candidate relative to reference" />
        </div>
        <div className="audio-grid">{[result.reference, result.candidate].map((f, i) => <div className="audio-card" key={i}><p className="eyebrow">{i === 0 ? 'REFERENCE' : 'CANDIDATE'}</p><strong>{f.filename}</strong><audio controls src={URL.createObjectURL(i === 0 ? reference! : candidate!)} /><div className="details"><span>Duration <b>{f.durationSeconds}s</b></span><span>Peak <b>{f.peakLevel}</b></span><span>RMS <b>{f.rmsLevel}</b></span><span>Silence <b>{f.silencePercent}%</b></span></div></div>)}</div>
        <p className="note">Compared duration: {result.metrics.comparedDurationSeconds}s. {result.notes.join(' ')}</p>
      </section>
    </>}
    <footer>AudioCompare · Technical signal comparison, not semantic audio understanding.</footer>
  </main>;
}
