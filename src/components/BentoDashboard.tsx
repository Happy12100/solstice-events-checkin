import React from 'react';
import { 
  QrCode, 
  Scan, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Printer, 
  ArrowRight,
  UserCheck,
  Send,
  Building,
  Activity,
  Layers,
  Radio
} from 'lucide-react';
import { Attendee, PrintRequest, ActivityLog } from '../types';

interface BentoDashboardProps {
  attendees: Attendee[];
  printRequests: PrintRequest[];
  activityLogs: ActivityLog[];
  onScanAttendee: (attendeeId: string) => { status: 'NEW_PENDING' | 'ALREADY_PENDING' | 'ALREADY_CHECKED_IN' | 'NOT_FOUND'; message: string };
  onSimulateWebhook: (requestId: string) => void;
  onViewBadge: (attendee: Attendee) => void;
  lastScanFeedback: {
    type: 'success' | 'warning' | 'info' | 'error';
    text: string;
    detail?: string;
  } | null;
}

export const BentoDashboard: React.FC<BentoDashboardProps> = ({
  attendees,
  printRequests,
  activityLogs,
  onScanAttendee,
  onSimulateWebhook,
  onViewBadge,
  lastScanFeedback,
}) => {
  const pendingJobs = attendees.filter(a => a.status === 'PENDING');

  return (
    <div className="space-y-4">
      {/* Top Banner with Kiosk Status */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></span>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">Kiosk Operations Bento Hub</h2>
          </div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mt-0.5">
            Real-time Asynchronous Check-In & Badge Dispatch Console
          </p>
        </div>

        {lastScanFeedback && (
          <div className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border ${
            lastScanFeedback.text === 'Badge printing pending'
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : lastScanFeedback.text === 'Badge printing is already pending'
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : lastScanFeedback.text === 'Attendee is already checked in'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-slate-100 text-slate-800 border-slate-300'
          }`}>
            <span className="w-2 h-2 rounded-full bg-current"></span>
            <span>Response: "{lastScanFeedback.text}"</span>
          </div>
        )}
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Cell 1: Check-in Scanner & Quick Select (Col 4) */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-3 flex items-center justify-between">
              <span className="flex items-center">
                <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                Check-in Scanner
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                Optical Cam
              </span>
            </h2>

            {/* Scanner Viewfinder Box */}
            <div className="bg-slate-100 rounded-xl aspect-4/3 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 mb-4 relative overflow-hidden group">
              <div className="w-20 h-20 bg-white rounded-xl shadow-inner flex items-center justify-center mb-2 border border-slate-200 group-hover:scale-105 transition">
                <QrCode className="w-10 h-10 text-slate-400 group-hover:text-blue-600 transition" />
              </div>
              <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
                Scanner Ready
              </p>
              <p className="text-[10px] text-slate-400">Position QR code to trigger</p>
            </div>
          </div>

          <div className="space-y-1.5 mt-2">
            <p className="text-[10px] text-slate-400 uppercase font-bold px-1 tracking-wider">
              1-Click Test Attendee Scan
            </p>
            {attendees.map((attendee) => (
              <button
                key={attendee.id}
                onClick={() => onScanAttendee(attendee.id)}
                className="w-full text-left px-3.5 py-2.5 bg-slate-50 hover:bg-blue-50/80 hover:border-blue-300 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-900 transition-all flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700 group-hover:border-blue-400">
                    {attendee.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">{attendee.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{attendee.id}</span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  attendee.status === 'CHECKED IN'
                    ? 'bg-emerald-100 text-emerald-800'
                    : attendee.status === 'PENDING'
                    ? 'bg-amber-100 text-amber-800 animate-pulse'
                    : 'bg-slate-200/80 text-slate-600'
                }`}>
                  {attendee.status}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Cell 2: Attendee Directory (Col 5) */}
        <div className="col-span-12 md:col-span-5 bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-800 flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
              Attendee Directory
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Total: {attendees.length}
            </span>
          </div>

          <div className="space-y-2.5 overflow-y-auto flex-1 pr-0.5">
            {attendees.map((attendee) => (
              <div 
                key={attendee.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition flex items-center justify-between shadow-2xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{attendee.name}</p>
                    <button
                      onClick={() => onViewBadge(attendee)}
                      className="text-[10px] text-blue-600 hover:underline font-semibold"
                    >
                      [View Badge]
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">{attendee.company}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: SOL-{attendee.id} • {attendee.passType}</p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    attendee.status === 'CHECKED IN'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : attendee.status === 'PENDING'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}>
                    {attendee.status}
                  </span>
                  {attendee.currentRequestId && (
                    <span className="text-[9px] text-amber-700 font-mono font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                      REQ_{attendee.currentRequestId}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Stack: Print Queue (Top) & Webhook Simulator (Bottom) (Col 3) */}
        <div className="col-span-12 md:col-span-3 flex flex-col gap-4">
          
          {/* Print Queue Bento Box */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col flex-1">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Print Queue</span>
              <span className="text-[10px] text-slate-400 font-mono font-normal">
                {pendingJobs.length} PENDING
              </span>
            </h2>

            <div className="flex-1 overflow-y-auto">
              {pendingJobs.length > 0 ? (
                <div className="space-y-2">
                  {pendingJobs.map((j) => (
                    <div key={j.id} className="p-2.5 bg-amber-50/60 rounded-xl border border-amber-200 flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></div>
                      <div className="text-xs truncate">
                        <p className="text-slate-800 font-bold truncate">{j.name}</p>
                        <p className="text-[10px] font-mono text-amber-800">Job: {j.currentRequestId}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center py-6 text-center">
                  <p className="text-xs text-slate-400 italic">Queue is empty</p>
                </div>
              )}
            </div>
          </div>

          {/* Printer Webhook Simulator Bento Box (Dark Accent in Bento) */}
          <div className="bg-slate-800 rounded-2xl shadow-md border border-slate-700 p-5 flex flex-col text-white">
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 opacity-90 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Printer Webhook</span>
            </h2>

            <p className="text-[10px] opacity-70 mb-3 leading-relaxed">
              Simulate physical printer completing a job and sending webhook to system.
            </p>

            <div className="space-y-2">
              {pendingJobs.length > 0 ? (
                pendingJobs.map((j) => (
                  <button
                    key={j.id}
                    onClick={() => {
                      if (j.currentRequestId) {
                        onSimulateWebhook(j.currentRequestId);
                      }
                    }}
                    className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
                  >
                    <Send className="w-3 h-3" />
                    <span>Confirm Print: {j.name}</span>
                  </button>
                ))
              ) : (
                <p className="text-xs italic opacity-40 text-center py-2 bg-slate-900/40 rounded-lg border border-slate-700/60">
                  No pending print jobs
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Bottom Bento Cell: System Activity Log (Full 12 cols) */}
        <div className="col-span-12 bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Activity Log (Chronological)</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              {activityLogs.length} events logged
            </span>
          </div>

          <div className="h-36 overflow-y-auto space-y-1.5 font-mono text-[11px] bg-slate-50 p-3.5 rounded-xl border border-slate-200 divide-y divide-slate-100">
            {activityLogs.length === 0 ? (
              <p className="text-slate-400 italic py-2">No activity events recorded yet.</p>
            ) : (
              activityLogs.map((log, idx) => {
                const eventText = log.event || log.message || log.title;
                let colorClass = 'text-slate-700';
                if (log.type === 'SCAN') colorClass = 'text-blue-700 font-semibold';
                if (log.type === 'PRINT_REQUEST') colorClass = 'text-indigo-700 font-semibold';
                if (log.type === 'PRINTER') colorClass = 'text-sky-700 font-medium';
                if (log.type === 'WEBHOOK' || log.type === 'SUCCESS' || log.type === 'STATUS_CHANGE') colorClass = 'text-emerald-700 font-bold';
                if (log.type === 'WARNING' || eventText.includes('blocked') || eventText.includes('ignored')) colorClass = 'text-amber-800 font-medium';

                return (
                  <div key={log.id} className="pt-1.5 first:pt-0 flex items-center gap-3">
                    <span className="text-slate-400 font-mono text-[10px] shrink-0">#{idx + 1}</span>
                    <span className="text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-[10px] shrink-0">
                      {log.timestamp}
                    </span>
                    <span className={`text-xs ${colorClass}`}>
                      {eventText}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
