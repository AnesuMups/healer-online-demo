'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

type ScanResult = { number?: string; expiry?: string };

export default function CardScanner({
  onScan,
  onCancel,
}: {
  onScan: (data: ScanResult) => void;
  onCancel: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<'starting' | 'ready' | 'scanning' | 'error'>('starting');
  const [errorMsg, setErrorMsg] = useState('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: 640, height: 480 },
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatus('ready');
      } catch {
        if (mounted) {
          setStatus('error');
          setErrorMsg('Camera access denied or not available.');
        }
      }
    })();
    return () => {
      mounted = false;
      stopCamera();
    };
  }, [stopCamera]);

  async function captureAndScan() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;
    setStatus('scanning');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setStatus('ready');
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

    try {
      const Tesseract = (await import('tesseract.js')).default;
      const result = await Tesseract.recognize(dataUrl, 'eng', { logger: () => {} });
      const text = result.data.text.replace(/\s/g, '');
      const numberMatch = text.match(/\d{13,19}/);
      const expiryMatch = text.match(/\d{1,2}\s*\/\s*\d{2,4}/) || text.match(/\d{4}/);
      const number = numberMatch ? numberMatch[0] : undefined;
      let expiry: string | undefined;
      if (expiryMatch) {
        const raw = expiryMatch[0].replace(/\s/g, '');
        if (raw.length === 4) expiry = raw.slice(0, 2) + '/' + raw.slice(2);
        else expiry = raw;
      }
      stopCamera();
      onScan({ number, expiry });
    } catch {
      setStatus('ready');
      setErrorMsg('Could not read card. Try again or enter manually.');
    }
  }

  if (status === 'error') {
    return (
      <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <p className="text-sm text-red-600">{errorMsg}</p>
        <p className="mt-2 text-sm text-stone-600">
          Enter your card details manually in the form above.
        </p>
        <button type="button" onClick={onCancel} className="btn-secondary mt-4">
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full object-cover"
          onLoadedMetadata={() => setStatus('ready')}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <p className="mt-2 text-sm text-stone-600">
        Position your card in frame, then click &quot;Capture &amp; scan&quot;. Enter the detected number in the card form above.
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={captureAndScan}
          disabled={status !== 'ready'}
          className="btn-primary flex-1 disabled:opacity-50"
        >
          {status === 'scanning' ? 'Scanning…' : 'Capture & scan'}
        </button>
        <button type="button" onClick={() => { stopCamera(); onCancel(); }} className="btn-secondary">
          Cancel
        </button>
      </div>
    </div>
  );
}
