import React, { useState } from 'react';
import { 
  Clock, 
  Activity, 
  Trash2, 
  Scan, 
  Printer, 
  CheckCircle2, 
  AlertCircle, 
  Info,
  Radio,
  ArrowUpDown,
  FileText,
  UserCheck,
  Ban
} from 'lucide-react';
import { ActivityLog } from '../types';

interface ActivityLogViewProps {
  logs: ActivityLog[];
  onClearLogs: () => void;
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({ logs, onClearLogs }) => {
  const [filter, setFilter] = useState<'ALL' | 'SCAN' | 'PRINT_REQUEST' | 'PRINTER' | 'WEBHOOK' | 'STATUS_CHANGE' | 'WARNING'>('ALL');
  const [sortOrder, setSortOrder] = useState<'CHRONOLOGICAL' | 'NEWEST_FIRST'>('CHRONOLOGICAL');

  const filteredLogs = logs.filter(log => {
    if (filter === 'ALL') return true;
    if (filter === 'SCAN' && log.type === 'SCAN') return true;
    if (filter === 'PRINT_REQUEST' && log.type === 'PRINT_REQUEST') return true;
    if (filter === 'PRINTER' && log.type === 'PRINTER') return true;
    if (filter === 'WEBHOOK' && (log.type === 'WEBHOOK' || log.type === 'SUCCESS')) return true;
    if (filter === 'STATUS_CHANGE' && log.type === 'STATUS_CHANGE') return true;
    if (filter === 'WARNING' && log.type === 'WARNING') return true;
    return false;
  });

  const displayLogs = sortOrder === 'CHRONOLOGICAL' ? filteredLogs : [...filteredLogs].reverse();

  const getLogIcon = (type?: ActivityLog['type'], eventText?: string) => {
    if (eventText?.includes('blocked') || eventText?.includes('ignored')) {
      return <Ban className="w-3.5 h-3.5 text-amber-600" />;
    }
    switch (type) {
      case 'SCAN':
        return <Scan className="w-3.5 h-3.5 text-blue-600" />;
      case 'PRINT_REQUEST':
        return <Printer className="w-3.5 h-3.5 text-indigo-600" />;
      case 'PRINTER':
        return <Printer className="w-3.5 h-3.5 text-blue-600" />;
      case 'WEBHOOK':
        return <Radio className="w-3.5 h-3.5 text-purple-600" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'STATUS_CHANGE':
        return <UserCheck className="w-3.5 h-3.5 text-emerald-600" />;
      case 'WARNING':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const getBadgeStyle = (type?: ActivityLog['type'], eventText?: string) => {
    if (eventText?.includes('blocked') || eventText?.includes('ignored')) {
      return 'bg-amber-100 text-amber-900 border-amber-300';
    }
    switch (type) {
      case 'SCAN':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'PRINT_REQUEST':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'PRINTER':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'WEBHOOK':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'SUCCESS':
      case 'STATUS_CHANGE':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'WARNING':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header Bento */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
            <Activity className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Activity Log
              </h1>
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {logs.length} Events Total
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Chronological audit trail of attendee check-ins, print queue requests, and printer webhooks.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Order Toggle */}
          <button
            onClick={() => setSortOrder(prev => prev === 'CHRONOLOGICAL' ? 'NEWEST_FIRST' : 'CHRONOLOGICAL')}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>{sortOrder === 'CHRONOLOGICAL' ? 'Chronological (Oldest First)' : 'Newest First'}</span>
          </button>

          {/* Clear Button */}
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-bold rounded-xl border border-slate-200 hover:border-rose-200 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Log</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 shadow-xs flex items-center gap-1.5 overflow-x-auto text-xs font-semibold scrollbar-none">
        <span className="text-[11px] text-slate-400 font-bold px-2 uppercase tracking-wider">Filter:</span>
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'ALL' ? 'bg-slate-900 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Events ({logs.length})
        </button>
        <button
          onClick={() => setFilter('SCAN')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'SCAN' ? 'bg-blue-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Scans
        </button>
        <button
          onClick={() => setFilter('PRINT_REQUEST')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'PRINT_REQUEST' ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Print Requests
        </button>
        <button
          onClick={() => setFilter('WEBHOOK')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'WEBHOOK' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Webhooks
        </button>
        <button
          onClick={() => setFilter('STATUS_CHANGE')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'STATUS_CHANGE' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Status Changes
        </button>
        <button
          onClick={() => setFilter('WARNING')}
          className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
            filter === 'WARNING' ? 'bg-amber-600 text-white font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Blocked / Ignored
        </button>
      </div>

      {/* Chronological Event Log Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        {displayLogs.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <Clock className="w-12 h-12 text-slate-300 mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No activity events recorded</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Check in an attendee via QR scan or trigger a printer webhook to record live events.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {/* Table Header */}
            <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <div className="flex items-center gap-6">
                <span className="w-8 text-center">#</span>
                <span className="w-24">Time</span>
                <span>Event Description</span>
              </div>
              <span>Category</span>
            </div>

            {/* Event Rows */}
            {displayLogs.map((log, index) => {
              const sequenceNum = sortOrder === 'CHRONOLOGICAL' ? index + 1 : logs.length - index;
              const eventDescription = log.event || log.message || log.title || 'Event triggered';
              const badgeClass = getBadgeStyle(log.type, eventDescription);

              return (
                <div 
                  key={log.id} 
                  className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    {/* Index */}
                    <span className="w-8 text-center text-xs font-mono font-bold text-slate-400">
                      {sequenceNum}
                    </span>

                    {/* Time */}
                    <div className="w-24 shrink-0 flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{log.timestamp}</span>
                    </div>

                    {/* Event Description (Simple & Readable) */}
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
                        {getLogIcon(log.type, eventDescription)}
                      </div>
                      <span className="text-sm font-bold text-slate-900">
                        {eventDescription}
                      </span>
                    </div>
                  </div>

                  {/* Metadata / Category Badge */}
                  <div className="flex items-center gap-2 self-start sm:self-center pl-12 sm:pl-0">
                    {log.requestId && (
                      <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        REQ_{log.requestId}
                      </span>
                    )}
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${badgeClass}`}>
                      {log.type?.replace('_', ' ') || 'EVENT'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Simple Log Spec Card */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 sm:p-6 text-white text-xs space-y-2 shadow-sm">
        <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>Activity Log Specifications</span>
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          The activity log tracks all pivotal event lifecycle transitions in order: QR scan initiation, print request generation, status updates to PENDING, physical badge printer receipt, inbound webhook validation, printing completion, status transitions to CHECKED IN, duplicate scan interception, and rejection of stale/unknown requests.
        </p>
      </div>
    </div>
  );
};
