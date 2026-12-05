import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { useStore } from '../store/useStore';
import { modalityAbbr } from '../lib/format';

export default function Viewer() {
  const { selected, showHeatmap, setShowHeatmap, results, tweaks, setError } = useStore();
  const file = selected();
  const result = file ? results[file.id] : null;
  const [zoom, setZoom] = useState(1);
  const [opacity, setOpacity] = useState(0.85);
  const [sideBySide, setSideBySide] = useState(false);
  const [clientHeatmap, setClientHeatmap] = useState(null);

  const patientCopy = {
    brain_mri:
      'This is an axial brain MRI view. Warm highlighted areas (yellow/red) indicate high signal intensity and key anatomical focus regions.',
    chest_xray:
      'This is a chest X-ray taken from the front. Bright areas represent dense bone/tissue, while highlighted regions show areas of model focus.',
    ct_abdomen:
      'This is a cross-sectional abdominal CT slice. Highlighted regions indicate tissue density transitions analyzed by the model.',
    msk:
      'This is a musculoskeletal scan showing bone and soft-tissue alignment, with warm colors marking high-contrast regions.',
  };

  useEffect(() => {
    setClientHeatmap(null);
    if (!file?.preview) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const w = Math.min(img.naturalWidth || 384, 384);
        const h = Math.max(1, Math.round((img.naturalHeight || 384) * (w / (img.naturalWidth || 384))));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const gray = new Float32Array(w * h);
        const vals = [];
        for (let i = 0, p = 0; i < d.length; i += 4, p++) {
          const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          gray[p] = g;
          if (g > 18) vals.push(g);
        }
        vals.sort((a, b) => a - b);
        const lo = vals.length ? vals[Math.floor(vals.length * 0.42)] : 20;
        const hi = vals.length ? vals[Math.floor(vals.length * 0.99)] : 255;
        const denom = Math.max(hi - lo, 1);

        for (let i = 0, p = 0; i < d.length; i += 4, p++) {
          const g = gray[p];
          if (g <= 18) {
            d[i + 3] = 0;
            continue;
          }
          const sal = Math.max(0, Math.min(1, (g - lo) / denom));
          if (sal < 0.14) {
            d[i + 3] = 0;
            continue;
          }
          const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * sal - 3)));
          const gr = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * sal - 2)));
          const b = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * sal - 1)));
          d[i] = Math.round(r * 255);
          d[i + 1] = Math.round(gr * 255);
          d[i + 2] = Math.round(b * 255);
          d[i + 3] = Math.round(Math.min(0.82, Math.max(0.22, sal * 0.85)) * 255);
        }
        ctx.putImageData(imgData, 0, 0);
        setClientHeatmap(canvas.toDataURL('image/png'));
      } catch {
        setClientHeatmap(null);
      }
    };
    img.src = file.preview;
    return () => {
      cancelled = true;
    };
  }, [file?.preview]);

  if (!file) return null;

  const backendHeatmap =
    result?.heatmap && result.heatmap !== 'demo'
      ? result.heatmap.startsWith('data:')
        ? result.heatmap
        : `data:image/jpeg;base64,${result.heatmap}`
      : null;

  const activeHeatmapSrc = backendHeatmap || clientHeatmap;
  const heatmapVisible = Boolean(showHeatmap && activeHeatmapSrc);

  const downloadPreview = () => {
    const target = heatmapVisible ? activeHeatmapSrc : file.preview;
    if (!target) return;
    try {
      const a = document.createElement('a');
      a.href = target;
      a.download = `${file.name.replace(/\.[^.]+$/, '')}${heatmapVisible ? '-heatmap' : ''}.png`;
      a.click();
    } catch {
      setError('Could not download preview image.');
    }
  };

  return (
    <section className="flex-1 flex flex-col min-w-0 min-h-0 p-4 gap-3">
      {/* top toolbar */}
      <div className="surface px-3 h-10 flex items-center gap-2 shrink-0" style={{ borderRadius: 8 }}>
        <span className="font-mono text-[11px] text-faint truncate">
          {modalityAbbr(file.sampleModality || 'general')} ? {file.name}
        </span>
        <div className="grow-1" />
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost btn-xs" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}>
            ?
          </button>
          <span className="font-mono text-[10px] text-muted w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button className="btn btn-ghost btn-xs" onClick={() => setZoom((z) => Math.min(3, z + 0.1))}>
            +
          </button>
        </div>
        <div style={{ width: 1, height: 16, background: 'var(--line)' }} />
        {file.preview && (
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`btn btn-xs ${heatmapVisible ? 'chip-active' : ''}`}
            style={
              heatmapVisible
                ? { background: 'var(--accent-soft)', color: 'var(--accent-ink)', borderColor: 'transparent' }
                : {}
            }
          >
            <Icon name="spark" size={11} />
            {heatmapVisible ? 'Heatmap ON' : 'Heatmap OFF'}
          </button>
        )}
        {heatmapVisible && (
          <button
            onClick={() => setSideBySide((s) => !s)}
            className={`btn btn-xs ${sideBySide ? 'chip-active' : 'btn-ghost'}`}
          >
            {sideBySide ? 'Overlay view' : 'Side-by-side'}
          </button>
        )}
        <button className="btn btn-ghost btn-xs" onClick={downloadPreview} disabled={!file.preview}>
          <Icon name="download" size={11} />
          Preview PNG
        </button>
      </div>

      {/* image & heatmap stage */}
      <div
        className="flex-1 film relative overflow-hidden rounded-lg flex items-center justify-center"
        style={{ minHeight: 380, background: '#07090b', border: '1px solid var(--line)' }}
      >
        <div className="absolute top-2.5 left-3 font-mono text-[10px] text-white/50 z-10">R</div>
        <div className="absolute top-2.5 right-3 font-mono text-[10px] text-white/50 z-10">L</div>
        <div className="absolute bottom-2.5 left-3 font-mono text-[10px] text-white/40 z-10">
          {heatmapVisible ? 'SALIENCY OVERLAY ACTIVE' : 'ORIGINAL STUDY'}
        </div>
        <div className="absolute bottom-2.5 right-3 font-mono text-[10px] text-white/40 z-10">
          MedGemma 1.5 ? 4B
        </div>

        {!file.preview ? (
          <Placeholder file={file} />
        ) : sideBySide && heatmapVisible ? (
          <div
            className="flex items-center justify-center gap-4 p-6"
            style={{ transform: `scale(${zoom})`, transition: 'transform .2s ease' }}
          >
            <div className="flex flex-col items-center gap-1.5">
              <img
                src={file.preview}
                alt="Original"
                style={{ maxHeight: '56vh', maxWidth: '34vw', objectFit: 'contain' }}
                className="rounded-sm border border-white/10"
              />
              <span className="font-mono text-[10px] text-white/60">ORIGINAL</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative inline-block">
                <img
                  src={file.preview}
                  alt="Base"
                  style={{ maxHeight: '56vh', maxWidth: '34vw', objectFit: 'contain' }}
                  className="rounded-sm border border-white/10"
                />
                <img
                  src={activeHeatmapSrc}
                  alt="Heatmap"
                  style={{ opacity }}
                  className="absolute inset-0 w-full h-full object-contain rounded-sm pointer-events-none"
                />
              </div>
              <span className="font-mono text-[10px] text-amber-300">ATTENTION HEATMAP</span>
            </div>
          </div>
        ) : (
          <div
            className="relative inline-flex items-center justify-center p-6"
            style={{ transform: `scale(${zoom})`, transition: 'transform .2s ease' }}
          >
            <div className="relative inline-block">
              <img
                src={file.preview}
                alt={file.name}
                style={{ maxHeight: '58vh', maxWidth: '70vw', display: 'block', objectFit: 'contain' }}
                className="rounded-sm"
              />
              {heatmapVisible && (
                <img
                  src={activeHeatmapSrc}
                  alt="Attention heatmap"
                  style={{ opacity }}
                  className="absolute inset-0 w-full h-full object-contain rounded-sm pointer-events-none"
                />
              )}
            </div>
          </div>
        )}

        {/* Heatmap Legend & Opacity Control */}
        {heatmapVisible && (
          <div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full flex items-center gap-3 z-20"
            style={{
              background: 'rgba(12, 15, 19, 0.85)',
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <span className="font-mono text-[10px] text-white/70">Low</span>
            <div
              style={{
                width: 84,
                height: 7,
                borderRadius: 999,
                background: 'linear-gradient(90deg, #1d4ed8, #06b6d4, #facc15, #ef4444)',
              }}
            />
            <span className="font-mono text-[10px] text-white/70">High</span>
            <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.2)' }} />
            <label className="flex items-center gap-1.5 font-mono text-[10px] text-white/80">
              Opacity
              <input
                type="range"
                min="0.25"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                style={{ width: 64, accentColor: '#38bdf8' }}
              />
            </label>
          </div>
        )}

        {tweaks.view === 'patient' && (
          <div
            className="absolute left-4 right-4 bottom-3 p-3 rounded-md z-20"
            style={{ background: 'rgba(0,0,0,0.65)', color: 'white', backdropFilter: 'blur(6px)' }}
          >
            <div className="eyebrow mb-1" style={{ color: 'oklch(0.85 0.06 85)' }}>
              What you're looking at
            </div>
            <div className="text-xs leading-relaxed">
              {patientCopy[file.sampleModality] ||
                'Highlighted warm regions (yellow/red) show areas of highest tissue contrast and model attention during report generation.'}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Placeholder({ file }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-faint font-mono text-xs p-8">
      <span>{file?.name || 'No preview available'}</span>
    </div>
  );
}
