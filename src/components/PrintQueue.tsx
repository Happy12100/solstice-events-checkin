import React from 'react';
import { 
  ListOrdered, 
  Printer, 
  CheckCircle2, 
  Clock, 
  Send, 
  Cpu, 
  Radio,
  Loader2,
  Calendar,
  User,
  Hash,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { PrintRequest } from '../types';

interface PrintQueueProps {
  printRequests: PrintRequest[];
  onSimulateWebhook: (requestId: string) => void;
  onNavigateToWebhook: () => void;
}

export const PrintQueue: React.FC<PrintQueueProps> = ({
  printRequests,
  onSimulateWebhook,
  onNavigateToWebhook,
}) => {
  const pendingJobs = printRequests.filter(r => r.status === 'PENDING');
  const printingJobs = printRequests.filter(r => r.status === 'PRINTING');
  const completedJobs = printRequests.filter(r => r.status === 'COMPLETED');

  const getStatusBadge = (status: 'PENDING' | 'PRINTING' | 'COMPLETED') => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            PENDING
          </span>
        );
      case 'PRINTING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-blue-100 text-blue-900 border border-blue-300">
            <Loader2 className="w-3.5 h-3.5 text-blue-700 animate-spin" />
            PRINTING
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            COMPLETED
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Queue Header Bento */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <ListOrdered className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Asynchronous Print Queue
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            In-memory asynchronous queue for physical badge dispatch. Kiosk checks in attendee to <strong className="text-amber-800">PENDING</strong>, generates a unique <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-700">Request ID</code>, and holds check-in completion until printer webhook signals <strong className="text-emerald-800">COMPLETED</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200 text-xs font-semibold">
            <span className="text-slate-500">Queue Buffer:</span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
              {pendingJobs.length} PENDING
            </span>
            {printingJobs.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-200">
                {printingJobs.length} PRINTING
              </span>
            )}
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
              {completedJobs.length} COMPLETED
            </span>
          </div>

          <button
            onClick={onNavigateToWebhook}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold rounded-2xl transition cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Open Badge Printer Simulator</span>
          </button>
        </div>
      </div>

      {/* Print Queue Bento Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {printRequests.length === 0 ? (
          <div className="p-14 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-3">
              <Printer className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Print Queue is Empty</h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              When an attendee scans their QR code at the check-in station or enters an ID (1, 2, 3), a print request will appear here in memory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-5">Request ID</th>
                  <th className="py-4 px-5">Attendee ID</th>
                  <th className="py-4 px-5">Attendee Name</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5">Time Created</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {printRequests.map((request) => {
                  return (
                    <tr key={request.requestId} className="hover:bg-slate-50/80 transition">
                      {/* Request ID */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1.5">
                          <Hash className="w-3.5 h-3.5 text-amber-600" />
                          <span className="font-mono font-bold text-sm text-amber-900 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                            REQ_{request.requestId}
                          </span>
                        </div>
                      </td>

                      {/* Attendee ID */}
                      <td className="py-4 px-5 font-mono text-xs font-bold text-slate-700">
                        {request.attendeeId}
                      </td>

                      {/* Attendee Name */}
                      <td className="py-4 px-5">
                        <div className="font-bold text-slate-900 text-sm">{request.attendeeName}</div>
                        <div className="text-[11px] text-slate-500">{request.company} • {request.passType}</div>
                      </td>

                      {/* Status (PENDING | PRINTING | COMPLETED) */}
                      <td className="py-4 px-5">
                        {getStatusBadge(request.status)}
                      </td>

                      {/* Time Created */}
                      <td className="py-4 px-5 text-xs text-slate-500 font-mono">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{request.createdAt}</span>
                        </div>
                        {request.printedAt && (
                          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            Done: {request.printedAt}
                          </div>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-right">
                        {request.status === 'PENDING' ? (
                          <button
                            onClick={() => onSimulateWebhook(request.requestId)}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-2xs inline-flex items-center gap-1.5 active:scale-95"
                            title="Simulate printer webhook confirming badge print"
                          >
                            <Send className="w-3 h-3" />
                            <span>Confirm Print Webhook</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Printed ✓
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Architecture Spec Card */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 sm:p-6 text-white text-xs space-y-2.5 shadow-sm">
        <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Queue Deduplication & Asynchronous Lifecycle Rules</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-slate-300">
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
            <strong className="text-amber-400 block mb-1">1. Unique Request ID</strong>
            Each check-in creates an in-memory queue job with a distinct <code className="font-mono text-white">REQ_XXXX</code> and marks attendee <strong className="text-amber-300">PENDING</strong>.
          </div>
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
            <strong className="text-blue-400 block mb-1">2. Deduplication Safeguard</strong>
            Duplicate scans of an attendee who is already <strong className="text-amber-300">PENDING</strong> or <strong className="text-emerald-400">CHECKED IN</strong> are ignored and will not enqueue duplicate jobs.
          </div>
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
            <strong className="text-emerald-400 block mb-1">3. Webhook Finalization</strong>
            Attendee status transitions to <strong className="text-emerald-400">CHECKED IN</strong> only after the physical printer webhook is received.
          </div>
        </div>
      </div>
    </div>
  );
};
