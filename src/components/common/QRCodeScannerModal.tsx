import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, RefreshCw, AlertCircle, CheckCircle2, ShieldCheck, Upload, UserCheck } from 'lucide-react';
import { Student } from '../../types';

interface QRCodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (student: Student, rawText: string) => void;
  students: Student[];
  title?: string;
}

export const QRCodeScannerModal: React.FC<QRCodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  students,
  title = "Live Camera QR ID Scanner"
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
  const [lastScannedText, setLastScannedText] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraList, setCameraList] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [manualInput, setManualInput] = useState<string>('');

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const readerElementId = 'vatc-qr-reader';

  // Stop scanner safely
  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
        html5QrcodeRef.current.clear();
      } catch (err) {
        console.warn('Error stopping QR scanner:', err);
      } finally {
        html5QrcodeRef.current = null;
        setIsScanning(false);
      }
    }
  };

  // Find student from scanned text
  const matchStudentFromText = (text: string): Student | null => {
    if (!text) return null;
    const cleanText = text.trim();

    // 1. Check exact regNo match or RegNo inside string (supports VATC/... and legacy VBIT/...)
    const regNoMatch =
      cleanText.match(/\b(?:VATC|VBIT)\/[A-Z]+\/\d+\/\d+/i) ||
      cleanText.match(/RegNo:\s*((?:VATC|VBIT)\/[^\s|]+)/i);
    const extractedRegNo = regNoMatch ? regNoMatch[1] || regNoMatch[0].replace(/^RegNo:\s*/i, '').trim() : null;

    if (extractedRegNo) {
      const matched = students.find(s => s.regNo.toLowerCase() === extractedRegNo.toLowerCase());
      if (matched) return matched;
    }

    // 2. Check full ID match
    const idMatch = students.find(s => s.id.toLowerCase() === cleanText.toLowerCase());
    if (idMatch) return idMatch;

    // 3. Check by fullName or partial string
    const nameMatch = students.find(s => 
      cleanText.toLowerCase().includes(s.fullName.toLowerCase()) || 
      s.fullName.toLowerCase().includes(cleanText.toLowerCase()) ||
      cleanText.toLowerCase().includes(s.regNo.toLowerCase())
    );
    if (nameMatch) return nameMatch;

    return null;
  };

  // Start camera scanning
  const startScanner = async () => {
    setErrorMessage(null);
    setScannedStudent(null);

    try {
      if (!html5QrcodeRef.current) {
        html5QrcodeRef.current = new Html5Qrcode(readerElementId);
      }

      // Check available cameras
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setCameraList(devices);
          if (!selectedCameraId) {
            setSelectedCameraId(devices[0].id);
          }
        }
      } catch (e) {
        console.warn('Could not list cameras:', e);
      }

      const cameraConfig = selectedCameraId 
        ? { deviceId: { exact: selectedCameraId } }
        : { facingMode };

      await html5QrcodeRef.current.start(
        cameraConfig,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Success callback
          setLastScannedText(decodedText);
          const student = matchStudentFromText(decodedText);
          
          if (student) {
            setScannedStudent(student);
            // Vibrate if available
            if (navigator.vibrate) navigator.vibrate(100);
            stopScanner();
          } else {
            setErrorMessage(`QR Code detected ("${decodedText.slice(0, 30)}..."), but no matching student reg number was found in system records.`);
          }
        },
        () => {
          // Failure callback per frame (silent)
        }
      );
      setIsScanning(true);
    } catch (err: any) {
      console.error('Camera QR scanner error:', err);
      setIsScanning(false);
      setErrorMessage(
        err?.message || 'Camera permission denied or camera not accessible in this environment.'
      );
    }
  };

  useEffect(() => {
    if (isOpen) {
      // Small timeout to allow DOM container to render
      const timer = setTimeout(() => {
        startScanner();
      }, 300);
      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    } else {
      stopScanner();
      setScannedStudent(null);
      setErrorMessage(null);
    }
  }, [isOpen, facingMode, selectedCameraId]);

  if (!isOpen) return null;

  const handleConfirmStudent = () => {
    if (scannedStudent) {
      onScanSuccess(scannedStudent, lastScannedText);
      onClose();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const html5Qrcode = new Html5Qrcode('vbit-qr-file-reader');
      const decodedText = await html5Qrcode.scanFile(file, true);
      setLastScannedText(decodedText);
      const student = matchStudentFromText(decodedText);
      if (student) {
        setScannedStudent(student);
        setErrorMessage(null);
      } else {
        setErrorMessage(`QR Code found in image ("${decodedText}"), but student was not found in records.`);
      }
    } catch (err: any) {
      setErrorMessage('Could not decode QR code from selected image file.');
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput) return;

    const student = matchStudentFromText(manualInput);
    if (student) {
      setScannedStudent(student);
      setLastScannedText(`Manual entry: ${manualInput}`);
      setErrorMessage(null);
    } else {
      setErrorMessage(`No student matching "${manualInput}" was found.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full text-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-950 via-slate-900 to-stone-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
              <Camera className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">{title}</h3>
              <p className="text-[11px] text-amber-200/80 font-medium">Point camera at Student Digital ID Card</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Camera Scanner Viewport */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col items-center justify-center min-h-[260px]">
            <div id={readerElementId} className="w-full h-full text-slate-300"></div>
            <div id="vbit-qr-file-reader" className="hidden"></div>

            {!isScanning && !scannedStudent && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-slate-950/90 text-center space-y-3">
                <Camera className="w-10 h-10 text-amber-400 animate-bounce" />
                <p className="text-xs text-slate-300 font-medium max-w-xs">
                  Initializing camera feed for instant student verification...
                </p>
                <button
                  onClick={startScanner}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white rounded-xl shadow-md transition-all flex items-center space-x-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Start Camera Feed</span>
                </button>
              </div>
            )}

            {/* Scanning Reticle Overlay */}
            {isScanning && !scannedStudent && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-dashed border-amber-400/80 rounded-2xl relative animate-pulse">
                  <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-amber-400"></div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-amber-400"></div>
                  <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-amber-400"></div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-amber-400"></div>
                </div>
              </div>
            )}
          </div>

          {/* Controls: Flip Camera & File Upload */}
          <div className="flex items-center justify-between text-xs text-slate-400 gap-2">
            {cameraList.length > 1 && (
              <button
                onClick={() => {
                  stopScanner();
                  setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
                }}
                className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-200 font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Switch Camera</span>
              </button>
            )}

            <label className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>Upload ID Image</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {/* Success Result Card */}
          {scannedStudent && (
            <div className="p-4 bg-emerald-950/80 border border-emerald-700/80 rounded-2xl text-white space-y-3 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-emerald-800 pb-2">
                <div className="flex items-center space-x-2 text-emerald-400 font-extrabold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>STUDENT VERIFIED MATCH</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-900/90 text-emerald-300 text-[10px] font-mono font-bold rounded-full">
                  MATCHED
                </span>
              </div>

              <div className="flex items-center space-x-3">
                {scannedStudent.photoUrl ? (
                  <img
                    src={scannedStudent.photoUrl}
                    alt={scannedStudent.fullName}
                    className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-500 shadow-md"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-emerald-900 text-emerald-200 border-2 border-emerald-500 shadow-md flex items-center justify-center font-extrabold text-base">
                    {(scannedStudent.fullName || 'ST').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="text-xs space-y-0.5">
                  <div className="font-extrabold text-sm text-white">{scannedStudent.fullName}</div>
                  <div className="text-amber-300 font-mono font-bold">{scannedStudent.regNo}</div>
                  <div className="text-slate-300 text-[11px]">{scannedStudent.program}</div>
                  <div className="text-emerald-400 text-[10px] font-semibold">{scannedStudent.department}</div>
                </div>
              </div>

              <div className="pt-1 flex items-center space-x-2">
                <button
                  onClick={handleConfirmStudent}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs rounded-xl text-white shadow-lg flex items-center justify-center space-x-1.5 transition-all"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Confirm & Check In</span>
                </button>
                <button
                  onClick={() => {
                    setScannedStudent(null);
                    startScanner();
                  }}
                  className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-semibold rounded-xl"
                >
                  Rescan
                </button>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {errorMessage && (
            <div className="p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-xl flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Fallback Manual Search */}
          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="text-[11px] text-slate-400 font-semibold">Or enter Reg No / Student Name manually:</div>
            <form onSubmit={handleManualSearch} className="flex space-x-2">
              <input
                type="text"
                placeholder="Enter Reg No or Student Name"
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl transition-all"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
