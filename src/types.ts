/**
 * Type definitions for Solstice Events Co. Check-in & Badge System
 */

export type AttendeeStatus = 'NOT CHECKED IN' | 'PENDING' | 'CHECKED IN';

export interface Attendee {
  id: string;
  name: string;
  status: AttendeeStatus;
  currentRequestId?: string | null;
  company: string;
  role: string;
  passType: 'VIP Full Access' | 'General Admission' | 'Keynote Speaker';
  email: string;
  tableOrTrack: string;
  avatarColor: string;
}

export type PrintJobStatus = 'PENDING' | 'PRINTING' | 'COMPLETED';

export interface PrintRequest {
  requestId: string;
  attendeeId: string;
  attendeeName: string;
  company: string;
  passType: string;
  status: PrintJobStatus;
  createdAt: string;
  printedAt?: string;
  printerId: string;
  station: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // Time e.g. "11:41:05"
  event: string;     // Event description e.g. "John Smith scanned QR code."
  type?: 'SCAN' | 'PRINT_REQUEST' | 'PRINTER' | 'WEBHOOK' | 'STATUS_CHANGE' | 'WARNING' | 'SUCCESS' | 'INFO';
  title?: string;
  message?: string;
  attendeeId?: string;
  requestId?: string;
}

export interface WebhookPayload {
  attendee_id: string | number;
  request_id: string | number;
  success: boolean;
  timestamp?: string;
}
