import { useState, useRef, useCallback, useEffect } from 'react';
import type { ApiInscriptionImage } from '../../api';
import './FloatingImageViewer.css';

interface FloatingImageViewerProps {
  images: ApiInscriptionImage[];
  onClose: () => void;
}

function resolveUrl(img: ApiInscriptionImage): string {
  const base = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:8000';
  const url = img.image_url_full || img.image_url || img.image || '';
  return url.startsWith('http') ? url : `${base}/media/${url}`;
}

export function FloatingImageViewer({ images, onClose }: FloatingImageViewerProps) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [pos, setPos] = useState({ x: 60, y: 80 });
  const [size, setSize] = useState({ w: 480, h: 400 });
  const dragging = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizing = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);
  const panning = useRef<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = images[index];
  if (!current) return null;

  const url = resolveUrl(current);

  // ─── Drag (title bar) ──────────────
  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      setPos({
        x: dragging.current.origX + (ev.clientX - dragging.current.startX),
        y: dragging.current.origY + (ev.clientY - dragging.current.startY),
      });
    };
    const onUp = () => { dragging.current = null; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [pos]);

  // ─── Resize (corner handle) ────────
  const onResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizing.current = { startX: e.clientX, startY: e.clientY, origW: size.w, origH: size.h };
    const onMove = (ev: MouseEvent) => {
      if (!resizing.current) return;
      setSize({
        w: Math.max(280, resizing.current.origW + (ev.clientX - resizing.current.startX)),
        h: Math.max(220, resizing.current.origH + (ev.clientY - resizing.current.startY)),
      });
    };
    const onUp = () => { resizing.current = null; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [size]);

  // ─── Pan image (drag on image area) ─
  const onPanStart = useCallback((e: React.MouseEvent) => {
    if (zoom <= 1) return;
    e.preventDefault();
    panning.current = { startX: e.clientX, startY: e.clientY, origPanX: pan.x, origPanY: pan.y };
    const onMove = (ev: MouseEvent) => {
      if (!panning.current) return;
      setPan({
        x: panning.current.origPanX + (ev.clientX - panning.current.startX),
        y: panning.current.origPanY + (ev.clientY - panning.current.startY),
      });
    };
    const onUp = () => { panning.current = null; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [zoom, pan]);

  // ─── Zoom (scroll wheel) ───────────
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.stopPropagation();
    setZoom((z) => Math.min(5, Math.max(0.25, z + (e.deltaY < 0 ? 0.15 : -0.15))));
  }, []);

  // Reset zoom/pan/rotation on image change
  useEffect(() => { setZoom(1); setPan({ x: 0, y: 0 }); setRotation(0); }, [index]);

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);
  const fitZoom = () => { setZoom(1); setPan({ x: 0, y: 0 }); setRotation(0); };
  const rotateCW = () => setRotation((r) => (r + 90) % 360);
  const rotateCCW = () => setRotation((r) => (r - 90 + 360) % 360);

  return (
    <div
      ref={containerRef}
      className="float-viewer"
      style={{ left: pos.x, top: pos.y, width: size.w, height: size.h }}
    >
      {/* Title bar — draggable */}
      <div className="float-viewer-titlebar" onMouseDown={onDragStart}>
        <span className="float-viewer-title">
          {current.is_drawing ? 'Drawing' : 'Photo'}
          {current.description_en ? ` — ${current.description_en}` : ''}
          <span className="float-viewer-counter">{index + 1}/{images.length}</span>
        </span>
        <div className="float-viewer-titlebar-actions">
          <button className="float-viewer-btn" onClick={fitZoom} title="Reset zoom">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </button>
          <button className="float-viewer-btn float-viewer-close" onClick={onClose} title="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Image area */}
      <div
        className="float-viewer-image-area"
        onWheel={onWheel}
        onMouseDown={onPanStart}
        style={{ cursor: zoom > 1 ? 'grab' : 'default' }}
      >
        <img
          src={url}
          alt={current.description_en || ''}
          draggable={false}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
            transformOrigin: 'center center',
            transition: panning.current ? 'none' : 'transform 0.1s',
          }}
        />
      </div>

      {/* Bottom bar — navigation + zoom info */}
      <div className="float-viewer-bottombar">
        {images.length > 1 && (
          <div className="float-viewer-nav">
            <button className="float-viewer-btn" onClick={prev} title="Previous">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button className="float-viewer-btn" onClick={next} title="Next">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        )}
        <div className="float-viewer-nav">
          <button className="float-viewer-btn" onClick={rotateCCW} title="Rotate left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 4v6h6" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>
          <button className="float-viewer-btn" onClick={rotateCW} title="Rotate right">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </button>
        </div>
        <span className="float-viewer-zoom-label">{Math.round(zoom * 100)}%{rotation !== 0 ? ` ${rotation}°` : ''}</span>
        {current.photographer && (
          <span className="float-viewer-meta">{current.photographer}</span>
        )}
      </div>

      {/* Resize handle */}
      <div className="float-viewer-resize" onMouseDown={onResizeStart} />
    </div>
  );
}
