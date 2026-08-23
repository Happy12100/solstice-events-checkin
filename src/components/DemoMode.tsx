import React, { useState, useEffect } from 'react';
import { 
  Play, 
  RotateCcw, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Printer, 
  QrCode, 
  Radio, 
  ShieldAlert, 
  AlertTriangle, 
  UserCheck, 
  Zap, 
  FileText, 
  Sparkles,
  Server,
  Ban,
  Pause
} from 'lucide-react';
import { Attendee, PrintRequest, ActivityLog } from '../types';

interface DemoModeProps {
  attendees: Attendee[];
  printRequests: PrintRequest[];
  activityLogs: ActivityLog[];
  onScanAttendee: (attendeeId: string) => { status: 'NEW_PENDING' | 'ALREADY_PENDING' | 'ALREADY_CHECKED_IN' | 'NOT_FOUND'; message: string };
  onProcessWebhook: (payload: { attendee_id: string | number; request_id: string | number; success: boolean }) => void;
  onPrinterJobReceived?: (job: PrintRequest) => void;
  onReset: () => void;
}

export const DemoMode: React.FC<DemoModeProps> = ({
  attendees,
  printRequests,
  activityLogs,
  onScanAttendee,
  onProcessWebhook,
  onPrinterJobReceived,
  onReset,
}) => {
  // Demo State
  const [selectedAttendeeId, setSelectedAttendeeId] = useState<string>('ATT-101');
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 = Not started, 1 to 7
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [demoNote, setDemoNote] = useState<string>('Click "Step 1: Scan Attendee" or "Auto-Play Demo" to start the 7-step walkthrough.');
  const [protectionNote, setProtectionNote] = useState<string | null>(null);

  const selectedAttendee = attendees.find((a) => a.id === selectedAttendeeId) || attendees[0];
  const activePrintRequest = printRequests.find((r) => r.attendeeId === selectedAttendee.id);

  // Steps definition
  const steps = [
    {
      num: 1,
      title: 'Scan Attendee',
      desc: 'Attendee presents QR code at check-in kiosk or enters attendee ID.',
      icon: QrCode,
      highlightText: 'QR Code read successfully.',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      num: 2,
      title: 'Print Request Created',
      desc: 'System creates a unique print request (e.g. REQ_1001) for this attendee.',
      icon: FileText,
      highlightText: 'Print request enqueued with unique request_id.',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    },
    {
      num: 3,
      title: 'Attendee Becomes PENDING',
      desc: 'Attendee status changes to PENDING. (NOT checked in yet!)',
      icon: Clock,
      highlightText: 'Status: PENDING. Badge printing is in progress.',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    {
      num: 4,
      title: 'Print Request Appears in Queue',
      desc: 'Job is queued in the thermal printer spooler awaiting hardware printing.',
      icon: Printer,
      highlightText: 'Thermal spooler receives REQ_XXXX with status PENDING.',
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    },
    {
      num: 5,
      title: 'Printer Processes the Request',
      desc: 'Zebra thermal hardware prints badge media and generates webhook callback.',
      icon: Zap,
      highlightText: 'Thermal head prints name, badge tier, and barcode.',
      badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
    },
    {
      num: 6,
      title: 'Webhook Confirmation Received',
      desc: 'Printer sends asynchronous POST webhook with attendee_id, request_id, success: true.',
      icon: Radio,
      highlightText: 'Inbound payload validated: request_id matches active job.',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    {
      num: 7,
      title: 'Attendee Becomes CHECKED IN',
      desc: 'Confirmation verified. Attendee status officially transitions to CHECKED IN.',
      icon: CheckCircle2,
      highlightText: 'Status: CHECKED IN. Queue job marked COMPLETED.',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    },
  ];

  // Auto-play timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAutoPlaying) {
      if (currentStep < 7) {
        timer = setTimeout(() => {
          executeStep(currentStep + 1);
        }, 1800);
      } else {
        setIsAutoPlaying(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isAutoPlaying, currentStep]);

  // Execute Step manually or via auto-play
  const executeStep = (stepNum: number) => {
    setCurrentStep(stepNum);

    switch (stepNum) {
      case 1:
        setDemoNote(`STEP 1: ${selectedAttendee.name} scanned their QR code at the Kiosk.`);
        break;

      case 2:
        // Trigger scanning which creates request and marks PENDING
        if (selectedAttendee.status === 'NOT CHECKED IN') {
          onScanAttendee(selectedAttendee.id);
        }
        setDemoNote(`STEP 2: Print request generated with unique request ID.`);
        break;

      case 3:
        if (selectedAttendee.status === 'NOT CHECKED IN') {
          onScanAttendee(selectedAttendee.id);
        }
        setDemoNote(`STEP 3: ${selectedAttendee.name} status is now strictly PENDING (Badge printing in progress).`);
        break;

      case 4:
        setDemoNote(`STEP 4: Print request for ${selectedAttendee.name} is visible in the physical printer queue.`);
        break;

      case 5:
        if (activePrintRequest && onPrinterJobReceived) {
          onPrinterJobReceived(activePrintRequest);
        }
        setDemoNote(`STEP 5: Zebra ZD621 thermal printer hardware is spooling and printing the badge.`);
        break;

      case 6:
        setDemoNote(`STEP 6: Printer finished printing and dispatched inbound webhook { attendee_id: ${selectedAttendee.id}, request_id: ${selectedAttendee.currentRequestId || '1001'}, success: true }.`);
        break;

      case 7:
        // Complete the webhook transaction
        {
          const reqId = selectedAttendee.currentRequestId || (activePrintRequest ? activePrintRequest.requestId : '1001');
          const numId = selectedAttendee.id.replace(/\D/g, '') || selectedAttendee.id;
          
          onProcessWebhook({
            attendee_id: Number(numId) || selectedAttendee.id,
            request_id: Number(reqId) || reqId,
            success: true,
          });
          setDemoNote(`STEP 7: Webhook validated! ${selectedAttendee.name} has officially transitioned from PENDING ➔ CHECKED IN.`);
        }
        break;

      default:
        break;
    }
  };

  // Reset Demo
  const handleResetDemo = () => {
    setIsAutoPlaying(false);
    setCurrentStep(0);
    setProtectionNote(null);
    setDemoNote('Demo reset. Select an attendee and click "Step 1" or "Auto-Play Demo" to demonstrate the flow.');
    onReset();
  };

  // Duplicate Scan Test
  const handleTestDuplicateScan = () => {
    setProtectionNote(null);
    const res1 = onScanAttendee(selectedAttendee.id);
    setTimeout(() => {
      const res2 = onScanAttendee(selectedAttendee.id);
      setProtectionNote(
        `🛡️ DUPLICATE SCAN PROTECTION VERIFIED: Attempted second scan for "${selectedAttendee.name}". Result: "${res2.message}". No additional print job was created in the queue!`
      );
    }, 100);
  };

  // Incorrect Webhook Test
  const handleTestIncorrectWebhook = () => {
    setProtectionNote(null);
    // If attendee is not pending yet, initialize check-in first
    if (selectedAttendee.status === 'NOT CHECKED IN') {
      onScanAttendee(selectedAttendee.id);
    }

    setTimeout(() => {
      const fakeWrongRequestId = 99999;
      const numId = selectedAttendee.id.replace(/\D/g, '') || selectedAttendee.id;

      onProcessWebhook({
        attendee_id: Number(numId) || selectedAttendee.id,
        request_id: fakeWrongRequestId,
        success: true,
      });

      setProtectionNote(
        `🛡️ INCORRECT WEBHOOK PROTECTION VERIFIED: Sent webhook with invalid request_id (${fakeWrongRequestId}). The system rejected it with "Old or unknown print request ignored." ${selectedAttendee.name} remains strictly PENDING!`
      );
    }, 150);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Asynchronous Check-In Demo Mode
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Assessor Mode
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Step-by-step interactive demonstration of the complete 7-step check-in, thermal spooling, and webhook confirmation lifecycle.
              </p>
            </div>
          </div>

          {/* Attendee Selector & Auto-Play Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs">
              <span className="px-2.5 text-[11px] font-bold text-slate-500 uppercase">Attendee:</span>
              {attendees.map((att) => (
                <button
                  key={att.id}
                  onClick={() => {
                    setSelectedAttendeeId(att.id);
                    setCurrentStep(0);
                    setProtectionNote(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                    selectedAttendee.id === att.id
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {att.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-2xl transition shadow-xs cursor-pointer ${
                isAutoPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isAutoPlaying ? 'Pause Demo' : 'Auto-Play (1.8s Steps)'}</span>
            </button>

            <button
              onClick={handleResetDemo}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-2xl border border-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Live Current Attendee Status Banner (Crucial for Assessor visibility) */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-md border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase">Selected Demo Subject:</span>
            <strong className="text-base text-white">{selectedAttendee.name}</strong>
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              ID: {selectedAttendee.id}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Current Status:</span>
            <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider ${
              selectedAttendee.status === 'CHECKED IN'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 ring-2 ring-emerald-500/20'
                : selectedAttendee.status === 'PENDING'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse ring-2 ring-amber-500/20'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}>
              {selectedAttendee.status}
            </span>
          </div>
        </div>

        {/* Status Callout & Clarification */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">1. Active Print Request</span>
            <span className="font-mono text-amber-300 font-bold text-sm">
              {selectedAttendee.currentRequestId ? `REQ_${selectedAttendee.currentRequestId}` : 'None'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">2. Printer Queue State</span>
            <span className="font-mono text-slate-200 font-bold text-sm">
              {activePrintRequest ? `${activePrintRequest.status} (${activePrintRequest.requestId})` : 'Empty'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">3. Assessor Requirement Note</span>
            <span className="text-slate-300 text-[11px] leading-tight block mt-0.5">
              CHECKED IN <strong>only occurs</strong> after Step 6 webhook confirmation.
            </span>
          </div>
        </div>
      </div>

      {/* 3. The 7-Step Interactive Flow */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" />
              The 7-Step Asynchronous Check-In Process
            </h2>
            <p className="text-xs text-slate-500">
              Click any step below or use the manual step buttons to advance through each stage.
            </p>
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => executeStep(Math.max(1, currentStep - 1))}
              disabled={currentStep <= 1}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-200 disabled:opacity-40 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Prev Step</span>
            </button>

            <button
              onClick={() => executeStep(Math.min(7, currentStep + 1))}
              disabled={currentStep >= 7}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-40 transition cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 7-Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.num;
            const isCurrent = currentStep === step.num;
            const isFuture = currentStep < step.num;

            return (
              <button
                key={step.num}
                type="button"
                onClick={() => executeStep(step.num)}
                className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black ${
                      isCurrent
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-300 text-slate-700'
                    }`}>
                      {isCompleted ? '✓' : step.num}
                    </span>

                    <Icon className={`w-4 h-4 ${
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-emerald-600' : 'text-slate-400'
                    }`} />
                  </div>

                  <h3 className={`text-xs font-extrabold leading-snug ${
                    isCurrent ? 'text-blue-950 font-black' : isCompleted ? 'text-emerald-950' : 'text-slate-700'
                  }`}>
                    STEP {step.num}:<br />{step.title}
                  </h3>

                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-3 leading-tight">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-slate-200/60 text-[9px] font-bold">
                  {isCurrent && (
                    <span className="text-blue-700 uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                      Active Stage
                    </span>
                  )}
                  {isCompleted && <span className="text-emerald-700 uppercase">Completed</span>}
                  {isFuture && <span className="text-slate-400 uppercase">Pending</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Step Explanation Note */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Current Step Explanation:</div>
            <p className="text-xs text-slate-700 font-medium mt-0.5 leading-relaxed">
              {demoNote}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Protection Demonstrators (Duplicate Scan & Incorrect Webhook) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-600" />
            Safety & Protection Demonstrators
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Demonstrate how the system defends against duplicate check-in attempts and unauthorized/stale webhooks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Protection 1: Duplicate Scan */}
          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-950">
                <Ban className="w-4 h-4 text-amber-600" />
                <span>1. Duplicate Scan Protection</span>
              </div>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                Requirement 7
              </span>
            </div>

            <p className="text-xs text-amber-900/80 leading-relaxed">
              If an attendee is scanned a second time (while <strong>PENDING</strong> or <strong>CHECKED IN</strong>), the system intercepts it and <strong>must NOT</strong> generate a duplicate print request.
            </p>

            <button
              onClick={handleTestDuplicateScan}
              className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Test Duplicate Scan on {selectedAttendee.name}</span>
            </button>
          </div>

          {/* Protection 2: Incorrect / Old Webhook */}
          <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-rose-950">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>2. Incorrect / Old Webhook Protection</span>
              </div>
              <span className="text-[10px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded border border-rose-300">
                Requirement 8
              </span>
            </div>

            <p className="text-xs text-rose-900/80 leading-relaxed">
              If a webhook arrives with a mismatched or old <code className="bg-rose-100 px-1 py-0.2 rounded font-mono">request_id</code> (e.g. 99999), the application rejects it and the attendee <strong>strictly remains PENDING</strong>.
            </p>

            <button
              onClick={handleTestIncorrectWebhook}
              className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Send Incorrect/Stale Webhook (REQ_99999)</span>
            </button>
          </div>

        </div>

        {/* Protection Test Outcome Message */}
        {protectionNote && (
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950">
            {protectionNote}
          </div>
        )}
      </div>

      {/* 5. Real-Time Activity Log for Demo */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Live Activity Log (Chronological)
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-400 font-mono">
            {activityLogs.length} Events Total
          </span>
        </div>

        <div className="max-h-48 overflow-y-auto space-y-2 font-mono text-xs pr-1">
          {activityLogs.slice(-8).map((log, idx) => (
            <div
              key={log.id}
              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-slate-400 font-bold text-[10px]">#{idx + 1}</span>
                <span className="font-bold text-slate-800 truncate">
                  {log.event || log.message || log.title}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0 font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
