import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  QrCode, 
  Printer, 
  CheckCircle2, 
  Clock, 
  Building, 
  ExternalLink
} from 'lucide-react';
import { Attendee, AttendeeStatus } from '../types';

interface AttendeeListProps {
  attendees: Attendee[];
  onScanAttendee: (attendeeId: string) => void;
  onSimulateWebhook: (requestId: string) => void;
  onViewBadge: (attendee: Attendee) => void;
}

export const AttendeeList: React.FC<AttendeeListProps> = ({
  attendees,
  onScanAttendee,
  onSimulateWebhook,
  onViewBadge,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendeeStatus>('ALL');

  const filteredAttendees = attendees.filter((attendee) => {
    const matchesSearch =
      attendee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      attendee.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      attendee.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (attendee.currentRequestId && attendee.currentRequestId.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || attendee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header & Filter Bento Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            Attendee Directory & Status Roster
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Roster for Solstice Technology Conference participants.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, ID, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-52 font-medium"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                statusFilter === 'ALL' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({attendees.length})
            </button>
            <button
              onClick={() => setStatusFilter('NOT CHECKED IN')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                statusFilter === 'NOT CHECKED IN' ? 'bg-white text-slate-800 shadow-2xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Not Checked In
            </button>
            <button
              onClick={() => setStatusFilter('PENDING')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                statusFilter === 'PENDING' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pending ({attendees.filter(a => a.status === 'PENDING').length})
            </button>
            <button
              onClick={() => setStatusFilter('CHECKED IN')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                statusFilter === 'CHECKED IN' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Checked In ({attendees.filter(a => a.status === 'CHECKED IN').length})
            </button>
          </div>
        </div>
      </div>

      {/* Bento Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Attendee Info</th>
                <th className="py-3.5 px-4">Pass & Track</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4">Print Request ID</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAttendees.map((attendee) => {
                return (
                  <tr key={attendee.id} className="hover:bg-slate-50/70 transition">
                    
                    {/* Attendee Info */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-700 text-xs">
                          {attendee.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <span>{attendee.name}</span>
                            <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                              {attendee.id}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Building className="w-3 h-3 text-slate-400" />
                            <span>{attendee.company}</span>
                            <span className="text-slate-300">•</span>
                            <span>{attendee.role}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Pass & Track */}
                    <td className="py-3.5 px-4">
                      <div className="text-xs">
                        <span className="font-bold text-slate-800 block">{attendee.passType}</span>
                        <span className="text-slate-500 text-[11px] block mt-0.5">{attendee.tableOrTrack}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {attendee.status === 'NOT CHECKED IN' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          NOT CHECKED IN
                        </span>
                      )}

                      {attendee.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
                          <Clock className="w-3 h-3 text-amber-600" />
                          PENDING
                        </span>
                      )}

                      {attendee.status === 'CHECKED IN' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          CHECKED IN
                        </span>
                      )}
                    </td>

                    {/* Current Request ID */}
                    <td className="py-3.5 px-4">
                      {attendee.currentRequestId ? (
                        <span className="font-mono text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {attendee.currentRequestId}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">None</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onScanAttendee(attendee.id)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg border border-slate-200 transition flex items-center gap-1 cursor-pointer"
                          title="Scan this attendee at Kiosk"
                        >
                          <QrCode className="w-3 h-3 text-blue-600" />
                          <span>Scan</span>
                        </button>

                        {attendee.status === 'PENDING' && attendee.currentRequestId && (
                          <button
                            onClick={() => onSimulateWebhook(attendee.currentRequestId!)}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 cursor-pointer shadow-2xs"
                            title="Simulate printer webhook confirming badge print"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Confirm Print</span>
                          </button>
                        )}

                        <button
                          onClick={() => onViewBadge(attendee)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition cursor-pointer"
                          title="Preview Conference Badge"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
