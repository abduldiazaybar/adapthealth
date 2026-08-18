import React, { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { ArrowLeft, CheckCircle2, FileText, Keyboard, Lightbulb, PlusSquare, Scan } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { parseGS1 } from '../lib/gs1';
import type { MobileView } from './MobileApp';

type ScanMode = 'Machine' | 'Box' | 'Transfer';

interface MobileScannerProps {
  mode: ScanMode;
  onClose: () => void;
  onManualEntry: () => void;
  navigateTo: (view: MobileView, params?: Record<string, string>) => void;
}

export const MobileScanner: React.FC<MobileScannerProps> = ({ mode, onClose, onManualEntry, navigateTo }) => {
  const { machines, boxes, scanCode, selectedBoxId, addMachineToBox } = useWarehouse();
  const readerId = `camera-reader-${useId().replaceAll(':', '')}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanCodeRef = useRef(scanCode);
  const onCloseRef = useRef(onClose);
  const navigateToRef = useRef(navigateTo);
  const decodedRef = useRef(false);
  const [scannedSn, setScannedSn] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const activeBox = boxes.find((box) => box.id === selectedBoxId) ?? boxes.find((box) => box.status.toLowerCase() === 'open') ?? boxes[0];
  const activeBoxId = activeBox?.id ?? 'BX-000184';

  useEffect(() => {
    scanCodeRef.current = scanCode;
    onCloseRef.current = onClose;
    navigateToRef.current = navigateTo;
  }, [navigateTo, onClose, scanCode]);

  useEffect(() => {
    let disposed = false;

    // Deferring startup avoids React Strict Mode's intentional mount/unmount probe
    // from opening two camera streams against the same video element.
    const startupTimer = window.setTimeout(async () => {
      if (disposed) return;
      const scanner = new Html5Qrcode(readerId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE, Html5QrcodeSupportedFormats.DATA_MATRIX],
        useBarCodeDetectorIfSupported: true,
        verbose: false,
      });
      scannerRef.current = scanner;

      try {
        await scanner.start(
          { facingMode: 'environment' },
          {
            // html5-qrcode decodes on the browser's main thread. Two targeted
            // passes per second keep the live preview smooth on warehouse phones.
            fps: 2,
            qrbox: (width, height) => {
              const edge = Math.floor(Math.min(width, height) * 0.62);
              return { width: edge, height: edge };
            },
            disableFlip: true,
            videoConstraints: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1920, min: 1280 },
              height: { ideal: 1080, min: 720 },
              frameRate: { ideal: 30, max: 30 },
              advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
            },
          },
          (decodedText) => {
            if (decodedRef.current) return;
            decodedRef.current = true;
            // Stop decoding immediately but let the camera preview continue.
            scanner.pause(false);

            if (mode === 'Transfer') {
              onCloseRef.current();
              navigateToRef.current('transfer', { scan: decodedText });
              return;
            }

            const parsed = parseGS1(decodedText);
            setScannedSn(parsed?.serialNumber?.trim() || decodedText.trim());
            void scanCodeRef.current(decodedText);
          },
          () => undefined,
        );

        if (disposed) {
          if (scanner.isScanning) await scanner.stop();
          scanner.clear();
          return;
        }

        setHasCamera(true);
        try {
          setTorchSupported(scanner.getRunningTrackCameraCapabilities().torchFeature().isSupported());
        } catch {
          setTorchSupported(false);
        }
      } catch (error) {
        if (disposed) return;
        console.warn('Camera access unavailable:', error);
        setCameraError('Camera access was denied or is unavailable. Enter the code manually instead.');
      }
    }, 80);

    return () => {
      disposed = true;
      window.clearTimeout(startupTimer);
      const scanner = scannerRef.current;
      scannerRef.current = null;
      if (!scanner) return;
      if (scanner.isScanning) {
        void scanner.stop()
          .then(() => scanner.clear())
          .catch((error) => console.warn('Camera stop failed:', error));
      } else {
        try {
          scanner.clear();
        } catch {
          // Startup may still be settling; the disposed branch above completes cleanup.
        }
      }
    };
  }, [mode, readerId]);

  const scannedMachine = scannedSn ? machines.find((machine) => machine.sn.toUpperCase() === scannedSn.toUpperCase()) : null;
  const scannedBox = scannedSn ? boxes.find((box) => box.id.toUpperCase() === scannedSn.toUpperCase()) : null;

  const toggleTorch = async () => {
    const scanner = scannerRef.current;
    if (!scanner?.isScanning || !torchSupported) return;
    try {
      const next = !torchOn;
      await scanner.getRunningTrackCameraCapabilities().torchFeature().apply(next);
      setTorchOn(next);
    } catch (error) {
      console.warn('Torch control unavailable:', error);
      setTorchSupported(false);
    }
  };

  const scanAnother = () => {
    decodedRef.current = false;
    setScannedSn(null);
    scannerRef.current?.resume();
  };

  const instruction = mode === 'Machine'
    ? 'Align the serial barcode inside the frame'
    : mode === 'Box'
      ? 'Align the warehouse box QR inside the frame'
      : 'Align the next transfer box QR inside the frame';

  return (
    <div className="camera-screen fixed inset-x-0 top-0 bottom-[82px] z-20 overflow-y-auto bg-white" role="dialog" aria-modal="true" aria-label={`Camera ${mode.toLowerCase()} scanner`}>
      <header className="camera-screen-header px-5 flex items-center justify-center relative border-b border-slate-100 bg-white">
        <button aria-label="Close camera scanner" onClick={onClose} className="camera-back-button absolute left-3 text-slate-800">
          <ArrowLeft className="w-7 h-7" />
        </button>
        <h1 className="text-xl font-extrabold">Scan {mode}</h1>
      </header>

      <main className="px-5 pt-5 pb-8">
        <p className="text-center text-slate-600 mb-5">{instruction}</p>

        <section className="camera-preview-shell relative aspect-square overflow-hidden bg-slate-950" aria-label="Live camera preview">
          <div id={readerId} className="camera-reader absolute inset-0 h-full w-full" />

          {!hasCamera && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90">
              <Scan className="w-12 h-12 text-white/70 mb-4" />
              <p className="text-white/80 text-center px-8">{cameraError || 'Starting camera…'}</p>
            </div>
          )}

          <div className="camera-reticle absolute inset-[10%] z-[5] pointer-events-none" aria-hidden="true">
            <span className="camera-corner camera-corner-tl" />
            <span className="camera-corner camera-corner-tr" />
            <span className="camera-corner camera-corner-bl" />
            <span className="camera-corner camera-corner-br" />
          </div>
        </section>

        <div className="flex justify-center -mt-5 relative z-10">
          <span className={`camera-ready-pill ${cameraError ? 'is-error' : ''}`}>
            <CheckCircle2 className="w-5 h-5" /> {cameraError ? 'Camera unavailable' : hasCamera ? 'Ready to scan' : 'Starting camera'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-8">
          <button onClick={onManualEntry} className="camera-utility-button secondary-button">
            <Keyboard className="w-6 h-6" /> Enter Manually
          </button>
          <button onClick={() => void toggleTorch()} disabled={!torchSupported} className={`camera-utility-button secondary-button ${torchOn ? 'is-active' : ''}`}>
            <Lightbulb className="w-6 h-6" /> {torchSupported ? (torchOn ? 'Flash On' : 'Flash') : 'No Flash'}
          </button>
        </div>

        <div className="camera-connection-row mt-7 pt-6 border-t border-slate-200">
          <span className={`h-2.5 w-2.5 rounded-full ${hasCamera ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span>{hasCamera ? 'Camera scanner connected' : cameraError ? 'Use manual entry' : 'Connecting to camera scanner'}</span>
        </div>
      </main>

      {scannedSn && (
        <section className="camera-result-sheet fixed inset-x-0 bottom-[82px] z-30 bg-white border-t border-slate-200 p-5">
          {scannedMachine ? (
            <>
              <div className="flex items-start justify-between gap-4 mb-5">
                <div><h2 className="section-title">{scannedMachine.model}</h2><p className="font-mono text-slate-500">SN {scannedMachine.sn}</p></div>
                <span className="status-chip status-success">{scannedMachine.status}</span>
              </div>
              <div className="space-y-3">
                <button onClick={() => { addMachineToBox(scannedMachine.sn, activeBoxId); onClose(); navigateTo('box-detail', { boxId: activeBoxId }); }} className="primary-button w-full flex items-center justify-center gap-2"><PlusSquare className="w-5 h-5" /> Add to Box {activeBoxId}</button>
                <button onClick={() => { onClose(); navigateTo('machine-detail', { sn: scannedMachine.sn }); }} className="secondary-button w-full flex items-center justify-center gap-2"><FileText className="w-5 h-5" /> View Full Record</button>
              </div>
            </>
          ) : scannedBox ? (
            <><h2 className="section-title">Warehouse Box</h2><p className="font-mono text-slate-500 mb-5">{scannedBox.id}</p><button onClick={() => { onClose(); navigateTo('box-detail', { boxId: scannedBox.id }); }} className="primary-button w-full">Manage Box</button></>
          ) : (
            <><h2 className="section-title">Code sent for validation</h2><p className="text-slate-600 mt-2 mb-5">If this is the wrong barcode, the validation message explains which machine Data Matrix or box QR to scan.</p><button onClick={scanAnother} className="secondary-button w-full">Scan another code</button></>
          )}
        </section>
      )}
    </div>
  );
};
