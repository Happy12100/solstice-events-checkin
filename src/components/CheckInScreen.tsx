import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Printer, 
  ArrowRight,
  UserCheck,
  Building,
  Search,
  Zap,
  Radio,
  Check,
  RotateCcw,
  BadgeCheck,
  IdCard,
  Send
} from 'lucide-react';
import { Attendee, PrintRequest } from '../types';

interface CheckInScreenProps {
  attendees: Attendee[];
  printRequests: PrintRequest[];
  onScanAttendee: (attendeeId: string) => { status: 'NEW_PENDING' | 'ALREADY_PENDING' | 'ALREADY_CHECKED_IN' | 'NOT_FOUND'; message: string };
  onNavigateToWebhook: () => void;
  lastScannedAttendee: Attendee | null;
  lastScanFeedback: {
    type: 'success' | 'warning' | 'info' | 'error';
    text: string;
    detail?: string;
  } | null;
}

export const CheckInScreen: React.FC<CheckInScreenProps> = ({
  attendees,
  printRequests,
  onScanAttendee,
  onNavigateToWebhook,
  lastScannedAttendee,
  lastScanFeedback,
}) => {
  const [qrInput, setQrInput] = useState('');
  const [isScanningAnim, setIsScanningAnim] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick lookup helper to preview attendee before or after scan
  const findAttendee = (query: string): Attendee | undefined => {
    if (!query.trim()) return undefined;
    const clean = query.trim().toLowerCase();
    return attendees.find((a) => {
      const aId = a.id.toLowerCase();
      const aNum = a.id.replace(/\D/g, ''); // "101", "102", "103"
      const simpleIndex = (attendees.indexOf(a) + 1).toString(); // "1", "2", "3"
      const lastDigit = aNum.slice(-1);
      return (
        aId === clean ||
        `att-${clean}` === aId ||
        `sol-${aId}` === clean ||
        a.name.toLowerCase() === clean ||
        a.name.toLowerCase().includes(clean) ||
        clean === simpleIndex ||
        clean === lastDigit ||
        clean === aNum
      );
    });
  };

  const currentAttendee = lastScannedAttendee || findAttendee(qrInput);

  const handleTriggerCheckIn = (inputId?: string) => {
    const targetId = (inputId !== undefined ? inputId : qrInput).trim();
    if (!targetId) {
      setErrorMessage('Please enter an Attendee ID (e.g., 1, 2, or 3) or scan a QR code.');
      return;
    }

    setErrorMessage(null);
    setIsScanningAnim(true);

    setTimeout(() => {
      const res = onScanAttendee(targetId);
      setIsScanningAnim(false);
      if (res.status === 'NOT_FOUND') {
        setErrorMessage(`No attendee found with ID "${targetId}". Please try 1, 2, or 3.`);
      }
    }, 250);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleTriggerCheckIn();
  };

  const handleSelectQuickId = (idNum: string) => {
    setQrInput(idNum);
    setErrorMessage(null);
    handleTriggerCheckIn(idNum);
  };

  // Status computation for display
  const getDisplayStatusInfo = (attendee: Attendee | null) => {
    if (!attendee) {
      return {
        label: 'Ready for check-in',
        badgeBg: 'bg-slate-100 text-slate-700 border-slate-300',
        icon: Sparkles,
        description: 'Scan your QR code or enter Attendee ID below to begin check-in.',
      };
    }

    if (attendee.status === 'NOT CHECKED IN') {
      return {
        label: 'Ready for check-in',
        badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: UserCheck,
        description: 'Attendee profile verified. Press "Check In" to send badge to printer.',
      };
    }

    if (attendee.status === 'PENDING') {
      return {
        label: 'Badge printing pending',
        badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
        icon: Clock,
        description: 'Please wait for badge printing confirmation.',
      };
    }

    if (attendee.status === 'CHECKED IN') {
      return {
        label: 'Checked In',
        badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        icon: CheckCircle2,
        description: 'Attendee has completed check-in.',
      };
    }

    return {
      label: 'Ready for check-in',
      badgeBg: 'bg-slate-100 text-slate-700 border-slate-300',
      icon: Sparkles,
      description: 'Ready for check-in.',
    };
  };

  const statusInfo = getDisplayStatusInfo(currentAttendee || null);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* 1. Large Kiosk Hero Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200 text-center relative overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Event Check-In Kiosk • Station #01</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            Solstice Events
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium mt-1.5 max-w-xl">
            Welcome to the Solstice Technology Conference 2026. Please scan your ticket or enter your Attendee ID to receive your printed badge.
          </p>
        </div>
      </div>

      {/* Main Kiosk Check-In Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Bento: Clear Scan Attendee QR Code Section (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs">
            
            {/* Section Heading */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/20">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    Scan Attendee QR Code
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Hold ticket QR code up to the optical reader
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Scanner Active
              </span>
            </div>

            {/* Kiosk Optical Viewfinder Card */}
            <div className="relative aspect-16/9 sm:aspect-21/9 max-h-[230px] rounded-2xl bg-slate-900 border-2 border-slate-800 flex flex-col items-center justify-center p-6 text-white overflow-hidden shadow-inner group">
              {/* Corner framing brackets */}
              <div className="absolute top-4 left-4 w-7 h-7 border-t-4 border-l-4 border-blue-500 rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-7 h-7 border-t-4 border-r-4 border-blue-500 rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-7 h-7 border-b-4 border-l-4 border-blue-500 rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-7 h-7 border-b-4 border-r-4 border-blue-500 rounded-br-lg" />

              {/* Laser Scan Line */}
              <div 
                className={`absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#38bdf8] transition-all duration-500 ${
                  isScanningAnim ? 'top-3/4 opacity-100' : 'top-1/4 opacity-75 animate-pulse'
                }`}
              />

              <div className="w-16 h-16 rounded-2xl bg-slate-800/90 border border-slate-700 flex items-center justify-center mb-2 group-hover:scale-105 transition shadow-lg">
                <QrCode className="w-8 h-8 text-blue-400" />
              </div>
              <p className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Position QR Code in Frame
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                or use the prototype input field below
              </p>
            </div>

            {/* QR-Code / ID Input Form */}
            <form onSubmit={handleFormSubmit} className="mt-5 space-y-3">
              <div>
                <label htmlFor="qrInput" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Prototype QR Code / Attendee ID Input:
                </label>
                <div className="relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="qrInput"
                    type="text"
                    placeholder="Enter Attendee ID (e.g. 1, 2, or 3)..."
                    value={qrInput}
                    onChange={(e) => {
                      setQrInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full pl-11 pr-24 py-3.5 bg-slate-50 border-2 border-slate-300 rounded-2xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition shadow-2xs"
                  />
                  {qrInput && (
                    <button
                      type="button"
                      onClick={() => setQrInput('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 bg-slate-200/70 hover:bg-slate-200 px-2 py-1 rounded-lg transition"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Big Prominent "Check In" Button */}
              <button
                type="submit"
                disabled={isScanningAnim}
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-extrabold text-base rounded-2xl shadow-md shadow-blue-600/25 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
              >
                <Zap className="w-5 h-5 fill-current" />
                <span>{isScanningAnim ? 'Processing...' : 'Check In'}</span>
              </button>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </form>

            {/* Quick 1-Tap Attendee ID Buttons (1, 2, 3) */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center justify-between">
                <span>Quick Select Prototype IDs (1, 2, 3):</span>
                <span className="text-[10px] text-blue-600 lowercase font-normal font-mono">tap to instant check in</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {attendees.map((att, idx) => {
                  const idNumber = (idx + 1).toString();
                  const isCurrent = currentAttendee?.id === att.id;

                  return (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() => handleSelectQuickId(idNumber)}
                      className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer group ${
                        isCurrent
                          ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/20'
                          : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-black">
                          {idNumber}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          att.status === 'CHECKED IN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : att.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}>
                          {att.status === 'NOT CHECKED IN' ? 'Ready' : att.status}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition">
                          {att.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          ID: {att.id}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Right Bento: Attendee Lookup Result & Status Display (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Main Status & Attendee Verification Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[420px]">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <IdCard className="w-4 h-4 text-blue-600" />
                  Kiosk Lookup Status
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  REAL-TIME SYNC
                </span>
              </div>

              {/* Status Banner with EXACT REQUIRED STATUS MESSAGES */}
              <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${statusInfo.badgeBg}`}>
                <div className="flex items-center gap-3">
                  <statusInfo.icon className={`w-6 h-6 shrink-0 ${
                    statusInfo.label === 'Badge printing pending' ? 'animate-spin' : ''
                  }`} />
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-75 block">
                      Current Status:
                    </span>
                    <h3 className="text-xl font-extrabold tracking-tight">
                      {statusInfo.label}
                    </h3>
                  </div>
                </div>

                {/* Specific explanation requirements */}
                <div className="mt-3 pt-2.5 border-t border-current/15 text-xs font-semibold leading-relaxed">
                  {statusInfo.label === 'Badge printing pending' ? (
                    <div className="space-y-1">
                      <p className="font-bold text-amber-950">
                        Please wait for badge printing confirmation.
                      </p>
                      <p className="text-[11px] text-amber-800 font-normal">
                        Thermal print spooler has received the request. Status will automatically update to "Checked In" upon physical print completion.
                      </p>
                    </div>
                  ) : statusInfo.label === 'Checked In' ? (
                    <div className="space-y-1">
                      <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-700" />
                        Attendee has completed check-in.
                      </p>
                      <p className="text-[11px] text-emerald-800 font-normal">
                        Badge printing is complete. Welcome to Solstice Tech Summit 2026!
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-600 font-normal">
                      {statusInfo.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Successful Lookup Attendee Profile */}
              {currentAttendee ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Verified Attendee Name:
                      </span>
                      <h4 className="text-lg font-black text-slate-900 tracking-tight">
                        {currentAttendee.name}
                      </h4>
                      <p className="text-xs text-slate-600 font-medium flex items-center gap-1 mt-0.5">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>{currentAttendee.company}</span>
                        <span>•</span>
                        <span>{currentAttendee.role}</span>
                      </p>
                    </div>

                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm font-black shadow-xs shrink-0">
                      {currentAttendee.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 text-xs">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Pass Type</span>
                      <span className="font-bold text-slate-800">{currentAttendee.passType}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Badge ID</span>
                      <span className="font-mono font-bold text-blue-700">SOL-{currentAttendee.id}</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 font-medium">
                    📍 {currentAttendee.tableOrTrack}
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center flex flex-col items-center justify-center text-slate-400">
                  <UserCheck className="w-8 h-8 mb-1.5 text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">No Attendee Selected</p>
                  <p className="text-[11px] text-slate-400 max-w-xs mt-0.5">
                    Type an ID (1, 2, or 3) or scan a QR code to view attendee information and proceed.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Actions based on state */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              {currentAttendee?.status === 'PENDING' ? (
                <button
                  type="button"
                  onClick={onNavigateToWebhook}
                  className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Open Badge Printer Simulator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : currentAttendee?.status === 'CHECKED IN' ? (
                <div className="flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200">
                  <BadgeCheck className="w-4 h-4 text-emerald-600" />
                  <span>Badge Issued • Check-In Completed</span>
                </div>
              ) : (
                <div className="text-center text-[11px] text-slate-400">
                  Kiosk System Connected • Fast Asynchronous Dispatch
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
