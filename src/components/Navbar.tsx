import React from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Printer, 
  Users, 
  QrCode, 
  Radio, 
  ListOrdered, 
  CheckCircle2, 
  Clock,
  LayoutGrid,
  FlaskConical
} from 'lucide-react';
import { Attendee, PrintRequest } from '../types';

interface NavbarProps {
  activeTab: 'demo' | 'testpanel' | 'checkin' | 'bento' | 'attendees' | 'queue' | 'webhook' | 'activity';
  setActiveTab: (tab: 'demo' | 'testpanel' | 'checkin' | 'bento' | 'attendees' | 'queue' | 'webhook' | 'activity') => void;
  attendees: Attendee[];
  printRequests: PrintRequest[];
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  attendees,
  printRequests,
  onReset,
}) => {
  const pendingCount = attendees.filter(a => a.status === 'PENDING').length;
  const checkedInCount = attendees.filter(a => a.status === 'CHECKED IN').length;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Company Branding */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-600/20 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">Solstice Events Co.</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Tech Conference 2026
                </span>
              </div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Event Check-in Kiosk • Device ID: KIOSK-04</p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white shadow-xs text-slate-700 border border-slate-200">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>Attendees: <strong className="text-slate-900">{attendees.length}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              <span>Pending Print: <strong>{pendingCount}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Checked In: <strong>{checkedInCount}</strong></span>
            </div>
          </div>

          {/* Reset Demo Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-lg border border-slate-200 transition active:scale-95 cursor-pointer shadow-2xs"
              title="Reset all attendees to NOT CHECKED IN and clear print queue"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Prototype</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 border-t border-slate-100 scrollbar-none text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab('demo')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'demo'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm font-black'
                : 'text-blue-800 bg-blue-50/80 hover:bg-blue-100 hover:text-blue-900 border border-blue-200/80'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>🌟 Assessor Demo Mode</span>
          </button>

          <button
            onClick={() => setActiveTab('testpanel')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'testpanel'
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 hover:text-indigo-900 border border-indigo-200/60'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>🧪 Assessment Testing Panel</span>
          </button>

          <button
            onClick={() => setActiveTab('checkin')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'checkin'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>1. Check-In Kiosk</span>
          </button>

          <button
            onClick={() => setActiveTab('bento')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'bento'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>2. Bento Hub</span>
          </button>

          <button
            onClick={() => setActiveTab('attendees')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'attendees'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>3. Directory ({attendees.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('queue')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'queue'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>4. Print Queue</span>
            {printRequests.filter(r => r.status === 'PENDING').length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                {printRequests.filter(r => r.status === 'PENDING').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('webhook')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer relative ${
              activeTab === 'webhook'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Printer className="w-4 h-4 text-blue-600" />
            <span>5. Badge Printer Simulator</span>
            {pendingCount > 0 && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>6. Activity Log</span>
          </button>
        </div>
      </div>
    </header>
  );
};
