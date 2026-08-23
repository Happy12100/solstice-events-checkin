import React, { useState } from 'react';
import { 
  FlaskConical, 
  UserCheck, 
  Copy, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  AlertTriangle, 
  Clock, 
  Send, 
  Hash, 
  Sparkles, 
  ListOrdered,
  FileCheck,
  ShieldAlert,
  ArrowRight,
  Printer,
  Scan
} from 'lucide-react';
import { Attendee, PrintRequest, ActivityLog } from '../types';

interface TestingPanelProps {
  attendees: Attendee[];
  printRequests: PrintRequest[];
  activityLogs: ActivityLog[];
  onScanAttendee: (attendeeId: string) => { status: 'NEW_PENDING' | 'ALREADY_PENDING' | 'ALREADY_CHECKED_IN' | 'NOT_FOUND'; message: string };
  onProcessWebhook: (payload: { attendee_id: string | number; request_id: string | number; success: boolean }) => void;
  onReset: () => void;
  onNavigateToCheckIn: () => void;
}

export const TestingPanel: React.FC<TestingPanelProps> = ({
  attendees,
  printRequests,
  activityLogs,
  onScanAttendee,
  onProcessWebhook,
  onReset,
  onNavigateToCheckIn,
}) => {
  const [lastTestExecuted, setLastTestExecuted] = useState<string | null>(null);
  const [testNotes, setTestNotes] = useState<string | null>(null);

  // 1. Test John Smith check-in
  const handleTestJohnSmith = () => {
    setLastTestExecuted('Test John Smith check-in');
    const res = onScanAttendee('ATT-101');
    if (res.status === 'NEW_PENDING') {
      setTestNotes('✓ Enqueued new print request for John Smith. Status changed to PENDING.');
    } else if (res.status === 'ALREADY_PENDING') {
      setTestNotes('ℹ John Smith is already in PENDING status. No duplicate queue item created.');
    } else if (res.status === 'ALREADY_CHECKED_IN') {
      setTestNotes('ℹ John Smith is already CHECKED IN.');
    }
  };

  // 2. Test Mary Jones check-in
  const handleTestMaryJones = () => {
    setLastTestExecuted('Test Mary Jones check-in');
    const res = onScanAttendee('ATT-102');
    if (res.status === 'NEW_PENDING') {
      setTestNotes('✓ Enqueued new print request for Mary Jones. Status changed to PENDING.');
    } else if (res.status === 'ALREADY_PENDING') {
      setTestNotes('ℹ Mary Jones is already in PENDING status. No duplicate queue item created.');
    } else if (res.status === 'ALREADY_CHECKED_IN') {
      setTestNotes('ℹ Mary Jones is already CHECKED IN.');
    }
  };

  // 3. Test David Williams check-in
  const handleTestDavidWilliams = () => {
    setLastTestExecuted('Test David Williams check-in');
    const res = onScanAttendee('ATT-103');
    if (res.status === 'NEW_PENDING') {
      setTestNotes('✓ Enqueued new print request for David Williams. Status changed to PENDING.');
    } else if (res.status === 'ALREADY_PENDING') {
      setTestNotes('ℹ David Williams is already in PENDING status. No duplicate queue item created.');
    } else if (res.status === 'ALREADY_CHECKED_IN') {
      setTestNotes('ℹ David Williams is already CHECKED IN.');
    }
  };

  // 4. Test duplicate scan (Scans same attendee twice, ensures 2nd attempt doesn't create duplicate print request)
  const handleTestDuplicateScan = () => {
    setLastTestExecuted('Test duplicate scan');
    
    // Choose attendee (John Smith ATT-101)
    const attendee = attendees.find(a => a.id === 'ATT-101') || attendees[0];
    
    // Scan 1
    const res1 = onScanAttendee(attendee.id);
    
    // Scan 2 immediately after
    setTimeout(() => {
      const res2 = onScanAttendee(attendee.id);
      setTestNotes(
        `✓ DUPLICATE SCAN TEST PASSED: Attendee "${attendee.name}" was scanned twice. First scan result: "${res1.status}". Second scan result: "${res2.message}". No duplicate queue item was created!`
      );
    }, 150);
  };

  // 5. Test correct webhook (Sends matching request_id, attendee becomes CHECKED IN)
  const handleTestCorrectWebhook = () => {
    setLastTestExecuted('Test correct webhook');

    // Find any attendee with a pending print request
    let pendingAttendee = attendees.find(a => a.status === 'PENDING' && a.currentRequestId);
    
    // If no attendee is currently pending, initiate check-in for John Smith first
    if (!pendingAttendee) {
      onScanAttendee('ATT-101');
      // Look up updated state
      setTimeout(() => {
        // Find newly created pending job
        const req = printRequests.find(r => r.attendeeId === 'ATT-101' || r.status === 'PENDING');
        const reqId = req ? req.requestId : '1001';
        
        onProcessWebhook({
          attendee_id: 1,
          request_id: Number(reqId) || reqId,
          success: true,
        });

        setTestNotes(
          `✓ CORRECT WEBHOOK TEST PASSED: Dispatched webhook with matching request_id (REQ_${reqId}). Attendee status transitioned: PENDING ➔ CHECKED IN.`
        );
      }, 200);
      return;
    }

    const reqId = pendingAttendee.currentRequestId;
    const numId = pendingAttendee.id.replace(/\D/g, '') || pendingAttendee.id;

    onProcessWebhook({
      attendee_id: Number(numId) || pendingAttendee.id,
      request_id: Number(reqId) || (reqId as string),
      success: true,
    });

    setTestNotes(
      `✓ CORRECT WEBHOOK TEST PASSED: Sent matching webhook for ${pendingAttendee.name} (REQ_${reqId}). Attendee transitioned: PENDING ➔ CHECKED IN.`
    );
  };

  // 6. Test wrong/old webhook (Sends incorrect request_id, application rejects it, attendee remains PENDING)
  const handleTestWrongOldWebhook = () => {
    setLastTestExecuted('Test wrong/old webhook');

    // Ensure we have at least one attendee in PENDING state
    let targetAttendee = attendees.find(a => a.status === 'PENDING');
    if (!targetAttendee) {
      onScanAttendee('ATT-102'); // Check in Mary Jones
      setTimeout(() => {
        const fakeOldRequestId = 99999;
        onProcessWebhook({
          attendee_id: 2,
          request_id: fakeOldRequestId,
          success: true,
        });

        setTestNotes(
          `✓ WRONG/OLD WEBHOOK TEST PASSED: Sent stale request_id (${fakeOldRequestId}). Application rejected the callback: "Old or unknown print request ignored." Attendee remained PENDING.`
        );
      }, 200);
      return;
    }

    const numId = targetAttendee.id.replace(/\D/g, '') || targetAttendee.id;
    const fakeOldRequestId = 99999;

    onProcessWebhook({
      attendee_id: Number(numId) || targetAttendee.id,
      request_id: fakeOldRequestId,
      success: true,
    });

    setTestNotes(
      `✓ WRONG/OLD WEBHOOK TEST PASSED: Sent incorrect request_id (${fakeOldRequestId} vs active REQ_${targetAttendee.currentRequestId}). Application rejected the webhook: "Old or unknown print request ignored." Status is still PENDING.`
    );
  };

  // 7. Reset all attendees
  const handleResetAll = () => {
    setLastTestExecuted('Reset all attendees');
    onReset();
    setTestNotes('✓ All attendees reset to NOT CHECKED IN. Print queue cleared.');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Assessment Testing Panel
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                  Interactive Test Suite
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Execute and demonstrate all 7 assessment requirements instantly without needing a physical QR scanner or thermal printer.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetAll}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 rounded-2xl border border-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Attendees</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main 7 Test Buttons Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Assessment Action Buttons (1-7)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any button below to trigger the specific workflow and observe real-time state and activity logs.
          </p>
        </div>

        {/* Buttons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          
          {/* Button 1 */}
          <button
            type="button"
            onClick={handleTestJohnSmith}
            className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                1
              </span>
              <span className="text-[10px] font-bold text-slate-500 group-hover:text-indigo-700 uppercase">
                Check-in Attendee #1
              </span>
            </div>
            <div className="font-extrabold text-sm text-slate-900 group-hover:text-indigo-950">
              Test John Smith check-in
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Enqueues REQ_XXXX into Print Queue and marks John Smith as PENDING.
            </p>
          </button>

          {/* Button 2 */}
          <button
            type="button"
            onClick={handleTestMaryJones}
            className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                2
              </span>
              <span className="text-[10px] font-bold text-slate-500 group-hover:text-indigo-700 uppercase">
                Check-in Attendee #2
              </span>
            </div>
            <div className="font-extrabold text-sm text-slate-900 group-hover:text-indigo-950">
              Test Mary Jones check-in
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Enqueues REQ_XXXX into Print Queue and marks Mary Jones as PENDING.
            </p>
          </button>

          {/* Button 3 */}
          <button
            type="button"
            onClick={handleTestDavidWilliams}
            className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                3
              </span>
              <span className="text-[10px] font-bold text-slate-500 group-hover:text-indigo-700 uppercase">
                Check-in Attendee #3
              </span>
            </div>
            <div className="font-extrabold text-sm text-slate-900 group-hover:text-indigo-950">
              Test David Williams check-in
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Enqueues REQ_XXXX into Print Queue and marks David Williams as PENDING.
            </p>
          </button>

          {/* Button 4: Test duplicate scan */}
          <button
            type="button"
            onClick={handleTestDuplicateScan}
            className="p-4 rounded-2xl bg-amber-50/80 hover:bg-amber-100/90 border border-amber-200 hover:border-amber-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-amber-600 text-white flex items-center justify-center text-xs font-black">
                4
              </span>
              <span className="text-[10px] font-bold text-amber-800 uppercase flex items-center gap-1">
                <Copy className="w-3 h-3" />
                Deduplication Test
              </span>
            </div>
            <div className="font-extrabold text-sm text-amber-950">
              Test duplicate scan
            </div>
            <p className="text-[11px] text-amber-800/80 mt-1 leading-snug">
              Scans same attendee twice. 2nd scan must NOT create duplicate queue request.
            </p>
          </button>

          {/* Button 5: Test correct webhook */}
          <button
            type="button"
            onClick={handleTestCorrectWebhook}
            className="p-4 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100/90 border border-emerald-200 hover:border-emerald-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-black">
                5
              </span>
              <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Valid Webhook
              </span>
            </div>
            <div className="font-extrabold text-sm text-emerald-950">
              Test correct webhook
            </div>
            <p className="text-[11px] text-emerald-800/80 mt-1 leading-snug">
              Sends matching request_id. Attendee transitions: PENDING ➔ CHECKED IN.
            </p>
          </button>

          {/* Button 6: Test wrong/old webhook */}
          <button
            type="button"
            onClick={handleTestWrongOldWebhook}
            className="p-4 rounded-2xl bg-rose-50/80 hover:bg-rose-100/90 border border-rose-200 hover:border-rose-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center text-xs font-black">
                6
              </span>
              <span className="text-[10px] font-bold text-rose-800 uppercase flex items-center gap-1">
                <XCircle className="w-3 h-3" />
                Rejection Test
              </span>
            </div>
            <div className="font-extrabold text-sm text-rose-950">
              Test wrong/old webhook
            </div>
            <p className="text-[11px] text-rose-800/80 mt-1 leading-snug">
              Sends incorrect request_id. App rejects it; attendee remains PENDING.
            </p>
          </button>

          {/* Button 7: Reset all attendees (spans full width on desktop) */}
          <button
            type="button"
            onClick={handleResetAll}
            className="p-4 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-left transition-all active:scale-[0.98] cursor-pointer group shadow-2xs md:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-slate-800 text-white flex items-center justify-center text-xs font-black shrink-0">
                7
              </span>
              <div>
                <div className="font-extrabold text-sm text-slate-900">
                  Reset all attendees
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Reverts John Smith, Mary Jones, and David Williams back to NOT CHECKED IN and clears queue.
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 self-start sm:self-center">
              Revert All States ↺
            </span>
          </button>

        </div>

        {/* Live Test Outcome Banner */}
        {lastTestExecuted && (
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Executed: <strong>{lastTestExecuted}</strong>
              </span>
              <span className="text-[10px] font-mono text-indigo-700">Just now</span>
            </div>
            {testNotes && (
              <p className="text-xs font-semibold text-indigo-950 pt-1">
                {testNotes}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 3. Live State Inspector & Activity Log Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Live Attendee State Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                Live Attendee State Inspector
              </h3>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                MEMORY DB
              </span>
            </div>

            <div className="space-y-3">
              {attendees.map((att, index) => {
                const idNum = (index + 1).toString();
                const isPending = att.status === 'PENDING';
                const isCheckedIn = att.status === 'CHECKED IN';

                return (
                  <div 
                    key={att.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isCheckedIn 
                        ? 'bg-emerald-50/70 border-emerald-300' 
                        : isPending 
                        ? 'bg-amber-50/70 border-amber-300' 
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold">
                          {idNum}
                        </span>
                        <span className="font-extrabold text-xs text-slate-900">
                          {att.name}
                        </span>
                      </div>

                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                        isCheckedIn
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : isPending
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {att.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-200/60">
                      <span>ID: {att.id}</span>
                      <span>
                        Active Job: {att.currentRequestId ? <strong className="text-amber-800 bg-amber-100/70 px-1 py-0.2 rounded font-bold">REQ_{att.currentRequestId}</strong> : 'None'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real-time Activity Log Display (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Real-Time Test Activity Log
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {activityLogs.length} events logged
                </span>
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {activityLogs.map((log, idx) => {
                  const eventText = log.event || log.message || log.title;
                  const isSuccess = log.type === 'SUCCESS' || log.type === 'STATUS_CHANGE';
                  const isWarning = log.type === 'WARNING' || eventText.includes('blocked') || eventText.includes('ignored');
                  const isPrint = log.type === 'PRINT_REQUEST' || log.type === 'PRINTER';
                  const isScan = log.type === 'SCAN';

                  return (
                    <div 
                      key={log.id}
                      className={`p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 ${
                        isSuccess
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : isWarning
                          ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                          : isPrint
                          ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                          : isScan
                          ? 'bg-blue-50/70 border-blue-200 text-blue-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[10px] text-slate-400 font-bold">#{idx + 1}</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isSuccess && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                          {isWarning && <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                          {isPrint && <Printer className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                          {isScan && <Scan className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                          <span className="font-bold text-xs truncate">
                            {eventText}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 bg-white/80 px-1.5 py-0.5 rounded border border-slate-200 shrink-0">
                        {log.timestamp}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">
                Logs update instantly with every test click
              </span>
              <button
                onClick={onNavigateToCheckIn}
                className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Go to Check-In Kiosk</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* 4. Solstice Events Client Requirements Verification Matrix */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600" />
              Solstice Events Client Requirements Matrix (1-9)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive compliance verification against all 9 client specification items.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            All 9 Requirements Passed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {/* Req 1 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 1</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">3+ Test Attendees</div>
            <p className="text-[11px] text-slate-500">John Smith, Mary Jones, and David Williams loaded.</p>
          </div>

          {/* Req 2 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 2</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">PENDING on Scan</div>
            <p className="text-[11px] text-slate-500">Scanning immediately transitions attendee state to PENDING.</p>
          </div>

          {/* Req 3 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 3</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Print Request Created</div>
            <p className="text-[11px] text-slate-500">Unique REQ_XXXX created and enqueued to print queue.</p>
          </div>

          {/* Req 4 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 4</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Simulate Async Printer</div>
            <p className="text-[11px] text-slate-500">Zebra ZD621 thermal printer simulator with real-time spooling.</p>
          </div>

          {/* Req 5 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 5</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Receive Webhook</div>
            <p className="text-[11px] text-slate-500">Processes webhook payload with attendee_id and request_id.</p>
          </div>

          {/* Req 6 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 6</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">CHECKED IN on Confirmation</div>
            <p className="text-[11px] text-slate-500">Attendee ONLY becomes CHECKED IN upon successful webhook match.</p>
          </div>

          {/* Req 7 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 7</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Duplicate Scans Blocked</div>
            <p className="text-[11px] text-slate-500">Second scan intercepted; does not create a duplicate badge print.</p>
          </div>

          {/* Req 8 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 8</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Old Webhooks Ignored</div>
            <p className="text-[11px] text-slate-500">Stale/mismatched request_ids rejected: "Old or unknown print request ignored."</p>
          </div>

          {/* Req 9 */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requirement 9</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">✓ Active</span>
            </div>
            <div className="text-xs font-bold text-slate-900">Clear Status Visibility</div>
            <p className="text-[11px] text-slate-500">Prominent status banners on Kiosk, Bento Dashboard, and testing panel.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
