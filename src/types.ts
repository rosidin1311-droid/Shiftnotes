/**
 * Types for ShiftNotes
 */

export type NoteType = 'produksi' | 'wip' | 'reminder' | 'catatan';

export interface BaseNote {
  id: string;
  type: NoteType;
  timestamp: number; // millisecond timestamp
  dateStr: string;   // YYYY-MM-DD
  archived: boolean; // whether moved to archive
}

export interface ProduksiNote extends BaseNote {
  type: 'produksi';
  part: string;
  qty: number;
  catatan?: string;
}

export interface WIPNote extends BaseNote {
  type: 'wip';
  part: string;
  qty: number;
  operation: 'tambah' | 'kurang'; // + or -
}

export interface ReminderNote extends BaseNote {
  type: 'reminder';
  judul: string;
  catatan: string;
  status: 'pending' | 'done';
}

export interface CatatanNote extends BaseNote {
  type: 'catatan';
  isi: string;
}

export type ShiftNote = ProduksiNote | WIPNote | ReminderNote | CatatanNote;

export interface ShiftStats {
  totalNotesToday: number;
  produksiCount: number;
  wipCount: number;
  reminderCount: number;
  catatanCount: number;
}
