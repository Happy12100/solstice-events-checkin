import React, { useState } from 'react';
import { 
  Printer, 
  Send, 
  FileCode, 
  Server, 
  CheckCircle2, 
  Clock, 
  Loader2, 
  Check, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  AlertTriangle,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { Attendee, PrintRequest, WebhookPayload } from '../types';

interface BadgePrinterSimulatorProps {
  attendees: Attendee[];
  printRequests: PrintRequest[];
  onProcessWebhook: (payload: { attendee_id: string | number; request_id: string | number; success: boolean }) => void;
  onPrinterJobReceived?: (job: PrintRequest) => void;
  lastSimulatedPayload: WebhookPayload | null;
  onNavigateToCheckIn: () => void;
}

export const BadgePrinterSimulator: React.FC<BadgePrinterSimulatorProps> = ({
  attendees,
  printRequests,
  onProcessWebhook,
  onPrinterJobReceived,
  lastSimulatedPayload,
  onNavigateToCheckIn,
}) => {
  const pendingRequests = printRequests.filter(r => r.status === 'PENDING');
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);

  // Custom simulation test states (for testing old/unknown IDs or failure cases)
  const [customAttendeeId, setCustomAttendeeId] = useState('');
  const [customRequestId, setCustomRequestId] = useState('');
  const [customSuccess, setCustomSuccess] = useState(true);

  const handlePrintBadgeClick = (req: PrintRequest) => {
    // 1. Log hardware receipt: "Badge printer received request #1."
    if (onPrinterJobReceived) {
      onPrinterJobReceived(req);
    }

    // 2. Simulate printer processing the job
    setProcessingRequestId(req.requestId);

    // 3. Simulate asynchronous callback after printer hardware processing
    setTimeout(() => {
      const attendeeNum = req.attendeeId.replace(/\D/g, '') || req.attendeeId;
      onProcessWebhook({
        attendee_id: Number(attendeeNum) || req.attendeeId,
        request_id: Number(req.requestId) || req.requestId,
        success: true,
      });
      setProcessingRequestId(null);
    }, 600);
  };

  const handleCustomWebhookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAttendeeId || !customRequestId) return;

    onProcessWebhook({
      attendee_id: isNaN(Number(customAttendeeId)) ? customAttendeeId : Number(customAttendeeId),
      request_id: isNaN(Number(customRequestId)) ? customRequestId : Number(customRequestId),
      success: customSuccess,
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* 1. Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <Printer className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Badge Printer Simulator
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Listener Online
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Simulates physical thermal badge hardware and inbound webhook callbacks to Solstice Cloud.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200 text-xs font-semibold">
              <span className="text-slate-500">Pending Jobs: </span>
              <strong className="text-amber-700 font-bold">{pendingRequests.length}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Pending Print Jobs List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Pending Print Jobs
                </h2>
                <p className="text-xs text-slate-500">
                  Queue jobs dispatched from the Check-In Kiosk awaiting hardware printing.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                {pendingRequests.length} Active
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="p-10 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-2xs">
                  <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">No Pending Print Jobs</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
                  All badges have been printed or no attendee check-ins are currently in PENDING state.
                </p>
                <button
                  onClick={onNavigateToCheckIn}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Go to Check-In Kiosk</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((job) => {
                  const isProcessing = processingRequestId === job.requestId;

                  return (
                    <div 
                      key={job.requestId}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                        isProcessing 
                          ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/20' 
                          : 'bg-white hover:bg-slate-50/80 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        
                        {/* Job Details */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-extrabold text-slate-900">
                              {job.attendeeName}
                            </h3>
                            <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              ID: {job.attendeeId}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="text-slate-500 font-medium">
                              Request ID: <strong className="font-mono text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">REQ_{job.requestId}</strong>
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500">
                              Created: <span className="font-mono text-slate-700">{job.createdAt}</span>
                            </span>
                          </div>

                          <div className="pt-1.5 flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Current Status:</span>
                            {isProcessing ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                                <Loader2 className="w-3 h-3 animate-spin text-blue-700" />
                                PRINTING...
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                                <Clock className="w-3 h-3 text-amber-700" />
                                {job.status}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* "Print Badge" Action Button */}
                        <div className="shrink-0">
                          <button
                            onClick={() => handlePrintBadgeClick(job)}
                            disabled={isProcessing || processingRequestId !== null}
                            className="w-full sm:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Printing Badge...</span>
                              </>
                            ) : (
                              <>
                                <Printer className="w-4 h-4" />
                                <span>Print Badge</span>
                              </>
                            )}
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Webhook Verification Rules Box */}
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-5 text-xs text-slate-600 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Webhook Protection Rules:</span>
            </div>
            <ul className="space-y-1.5 text-[11px] list-disc list-inside text-slate-600">
              <li>
                <strong className="text-slate-800">Matching Request ID:</strong> Webhook <code className="bg-slate-200 px-1 py-0.2 rounded font-mono">request_id</code> is compared against the attendee's <code className="bg-slate-200 px-1 py-0.2 rounded font-mono">currentRequestId</code>.
              </li>
              <li>
                <strong className="text-slate-800">Mismatch Protection:</strong> If different, status is untouched and logs: <em className="text-rose-700">"Old or unknown print request ignored."</em>
              </li>
              <li>
                <strong className="text-slate-800">Already Checked In Protection:</strong> If attendee is already <code className="text-emerald-700 font-bold">CHECKED IN</code>, no duplicate print occurs and logs: <em className="text-blue-700">"Attendee is already checked in."</em>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Webhook Inbound Payload & Event Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 text-white shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Webhook Callback Inspector</h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                POST /api/webhooks
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              When a badge prints, the thermal unit dispatches this JSON payload back to the application endpoint:
            </p>

            {/* Live JSON Payload Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-blue-400" />
                  Simulated Webhook Payload:
                </span>
                <span className="text-[10px] font-mono text-slate-500">application/json</span>
              </div>

              <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed shadow-inner">
                {JSON.stringify(
                  lastSimulatedPayload || (
                    pendingRequests[0]
                      ? {
                          attendee_id: Number(pendingRequests[0].attendeeId.replace(/\D/g, '')) || pendingRequests[0].attendeeId,
                          request_id: Number(pendingRequests[0].requestId) || pendingRequests[0].requestId,
                          success: true
                        }
                      : {
                          attendee_id: 1,
                          request_id: 1001,
                          success: true
                        }
                  ),
                  null,
                  2
                )}
              </pre>
            </div>

            {/* State Transition Result */}
            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                State Transition Logic:
              </span>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-amber-400 font-bold">PENDING</span>
                <span className="text-slate-500">➔ (if request_id matches & success) ➔</span>
                <span className="text-emerald-400 font-bold">CHECKED IN</span>
              </div>
            </div>

          </div>

          {/* Test Custom/Stale Webhook Card (Interactive Tester for Edge Cases) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Simulate Stale / Mismatch Webhook (Edge Cases)
            </h3>
            
            <form onSubmit={handleCustomWebhookSubmit} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">attendee_id</label>
                  <input
                    type="text"
                    placeholder="e.g. 1 or ATT-101"
                    value={customAttendeeId}
                    onChange={(e) => setCustomAttendeeId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">request_id</label>
                  <input
                    type="text"
                    placeholder="e.g. 9999 (old ID)"
                    value={customRequestId}
                    onChange={(e) => setCustomRequestId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={customSuccess}
                    onChange={(e) => setCustomSuccess(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>success: {customSuccess ? 'true' : 'false'}</span>
                </label>

                <button
                  type="submit"
                  disabled={!customAttendeeId || !customRequestId}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold text-xs rounded-lg transition disabled:opacity-40 cursor-pointer"
                >
                  Send Custom Webhook
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
