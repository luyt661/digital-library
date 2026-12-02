import React, { useState, useEffect, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

export default function BarcodeScannerModal({ isOpen, onClose, onScan, expectedBarcode }) {
    const [isScanning, setIsScanning] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const videoRef = useRef(null);
    const codeReaderRef = useRef(new BrowserMultiFormatReader());
    const controlsRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            setManualCode(expectedBarcode || '');
            startScanner();
        } else {
            stopScanner();
            setManualCode('');
        }
        return () => stopScanner();
    }, [isOpen, expectedBarcode]);

    const stopScanner = () => {
        setIsScanning(false);
        if (controlsRef.current) {
            controlsRef.current.stop();
            controlsRef.current = null;
        }
    };

    const startScanner = () => {
        setIsScanning(true);
        setTimeout(async () => {
            try {
                if (!videoRef.current) {
                    setIsScanning(false);
                    return;
                }
                const controls = await codeReaderRef.current.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
                    if (result) {
                        onScan(result.getText());
                        stopScanner();
                        onClose();
                    }
                });
                controlsRef.current = controls;
            } catch (err) {
                console.warn('Camera scanner not available, manual entry ready:', err);
                setIsScanning(false);
            }
        }, 100);
    };

    const handleManualSubmit = (e) => {
        if (e) e.preventDefault();
        if (manualCode.trim()) {
            onScan(manualCode.trim());
            stopScanner();
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm transition-all duration-300 animate-in fade-in">
            <div className="bg-card w-full max-w-lg rounded-xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95 duration-300 relative mx-4">
                <div className="px-6 py-4 border-b border-border bg-card flex justify-between items-center">
                    <h2 className="text-xl font-bold text-primary">Scan or Enter Barcode</h2>
                    <button className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors" onClick={() => { stopScanner(); onClose(); }}>
                        <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                </div>
                
                <div className="p-6 bg-card space-y-4">
                    <div className="rounded-xl overflow-hidden border border-border bg-black aspect-video relative flex items-center justify-center">
                        <video ref={videoRef} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 border-4 border-blue-500/50 m-6 rounded-xl pointer-events-none">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500/80 animate-pulse"></div>
                        </div>
                    </div>
                    <p className="text-xs text-center text-muted-foreground font-medium">Position the barcode inside the camera frame or enter it manually below:</p>

                    <form onSubmit={handleManualSubmit} className="flex gap-2">
                        <input 
                            type="text" 
                            value={manualCode} 
                            onChange={(e) => setManualCode(e.target.value)}
                            placeholder="Enter barcode (e.g. BC-1001)..." 
                            className="flex-1 px-4 py-2 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            autoFocus
                        />
                        <button 
                            type="submit"
                            disabled={!manualCode.trim()}
                            className="px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                        >
                            Confirm
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
