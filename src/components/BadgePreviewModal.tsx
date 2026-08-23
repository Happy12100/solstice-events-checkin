import React from 'react';
import { X, QrCode } from 'lucide-react';
import { Attendee } from '../types';

interface BadgePreviewModalProps {
  attendee: Attendee | null;
  onClose: () => void;
}

export const BadgePreviewModal: React.FC<BadgePreviewModalProps> = ({ attendee, onClose }) => {
  if (!attendee) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 shadow-xl overflow-hidden text-center">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Lanyard Top Slot Ring */}
        <div className="w-16 h-2 bg-slate-300 rounded-full mx-auto mb-4 border border-slate-400 shadow-inner" />

        {/* Badge Card Container */}
        <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 relative overflow-hidden">
          
          {/* Header Banner */}
          <div className="bg-slate-900 -mx-6 -mt-6 p-4 text-white text-left mb-6 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest uppercase opacity-80">
                Solstice Events Co.
              </span>
              <span className="text-[9px] font-mono bg-white/10 px-2 py-0.5 rounded-full">
                TECH CONF 2026
              </span>
            </div>
            <h4 className="text-sm font-black tracking-tight mt-0.5">SUMMIT ALL-ACCESS</h4>
          </div>

          {/* Attendee Info */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border-2 border-blue-200 flex items-center justify-center text-blue-700 text-xl font-black shadow-xs mb-3">
              {attendee.name.split(' ').map(n => n[0]).join('')}
            </div>

            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {attendee.name}
            </h3>
            <p className="text-xs font-semibold text-blue-600 mt-0.5">
              {attendee.role}
            </p>
            <p className="text-xs text-slate-500 font-medium">
              {attendee.company}
            </p>
          </div>

          {/* Pass Type Badge */}
          <div className="my-3 py-1 px-3 bg-slate-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider inline-block">
            {attendee.passType}
          </div>

          {/* Track */}
          <div className="p-2 bg-slate-50 rounded-xl text-[11px] text-slate-600 font-medium border border-slate-200 mb-3">
            {attendee.tableOrTrack}
          </div>

          {/* QR Code and ID */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="text-left">
              <span className="text-[9px] text-slate-400 font-mono uppercase block">Badge ID</span>
              <span className="text-xs font-mono font-bold text-slate-900">SOL-{attendee.id}</span>
            </div>

            <div className="p-1 bg-white border border-slate-200 rounded-lg shadow-2xs">
              <QrCode className="w-7 h-7 text-slate-900" />
            </div>
          </div>
        </div>

        {/* Current State in System */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Kiosk Status:</span>
          <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
            attendee.status === 'CHECKED IN'
              ? 'bg-emerald-100 text-emerald-800'
              : attendee.status === 'PENDING'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-slate-100 text-slate-700'
          }`}>
            {attendee.status}
          </span>
        </div>

      </div>
    </div>
  );
};
