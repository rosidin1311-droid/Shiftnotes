import { useState, useEffect, useCallback, useMemo } from 'react';
import { ShiftNote, NoteType, ShiftStats } from '../types';
import { storageService } from '../services/storage';

export function useShiftNotes() {
  const [notes, setNotes] = useState<ShiftNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load notes from storage
  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await storageService.getNotes();
      setNotes(data);
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Active (unarchived) notes for the current shift
  const activeNotes = useMemo(() => {
    return notes.filter((note) => !note.archived);
  }, [notes]);

  // Archived notes
  const archivedNotes = useMemo(() => {
    return notes.filter((note) => note.archived);
  }, [notes]);

  // Statistics for active notes (today's shift notes)
  const stats = useMemo<ShiftStats>(() => {
    const active = notes.filter((note) => !note.archived);
    return {
      totalNotesToday: active.length,
      produksiCount: active.filter((n) => n.type === 'produksi').length,
      wipCount: active.filter((n) => n.type === 'wip').length,
      reminderCount: active.filter((n) => n.type === 'reminder').length,
      catatanCount: active.filter((n) => n.type === 'catatan').length,
    };
  }, [notes]);

  // Helper to generate current date string YYYY-MM-DD
  const getLocalDateStr = (): string => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Add a new note
  const addNote = useCallback(async (
    type: NoteType,
    payload: any
  ): Promise<ShiftNote> => {
    const timestamp = Date.now();
    const dateStr = getLocalDateStr();
    const id = `${type}_${timestamp}_${Math.random().toString(36).substr(2, 5)}`;

    const base = {
      id,
      type,
      timestamp,
      dateStr,
      archived: false,
    };

    let newNote: ShiftNote;

    switch (type) {
      case 'produksi':
        newNote = {
          ...base,
          type: 'produksi',
          part: payload.part.trim(),
          qty: Number(payload.qty),
          catatan: payload.catatan?.trim() || undefined,
        };
        break;
      case 'wip':
        newNote = {
          ...base,
          type: 'wip',
          part: payload.part.trim(),
          qty: Number(payload.qty),
          operation: payload.operation as 'tambah' | 'kurang',
        };
        break;
      case 'reminder':
        newNote = {
          ...base,
          type: 'reminder',
          judul: payload.judul.trim(),
          catatan: payload.catatan?.trim() || '',
          status: 'pending',
        };
        break;
      case 'catatan':
        newNote = {
          ...base,
          type: 'catatan',
          isi: payload.isi.trim(),
        };
        break;
      default:
        throw new Error(`Invalid note type: ${type}`);
    }

    // Save in storage
    await storageService.saveNote(newNote);
    
    // Update local state
    setNotes((prev) => [newNote, ...prev]);

    return newNote;
  }, []);

  // Update a note (e.g. toggle reminder status)
  const updateNote = useCallback(async (updatedNote: ShiftNote) => {
    await storageService.saveNote(updatedNote);
    setNotes((prev) =>
      prev.map((note) => (note.id === updatedNote.id ? updatedNote : note))
    );
  }, []);

  // Toggle reminder status specifically
  const toggleReminderStatus = useCallback(async (id: string) => {
    const noteToUpdate = notes.find((n) => n.id === id);
    if (noteToUpdate && noteToUpdate.type === 'reminder') {
      const updated: ShiftNote = {
        ...noteToUpdate,
        status: noteToUpdate.status === 'pending' ? 'done' : 'pending',
      };
      await updateNote(updated);
    }
  }, [notes, updateNote]);

  // Delete a note
  const deleteNote = useCallback(async (id: string) => {
    await storageService.deleteNote(id);
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  // Selesai Shift - archive all active notes
  const finishShift = useCallback(async () => {
    await storageService.archiveActiveNotes();
    // Reload to get updated archive state
    await loadNotes();
  }, [loadNotes]);

  return {
    notes,
    activeNotes,
    archivedNotes,
    stats,
    isLoading,
    addNote,
    toggleReminderStatus,
    deleteNote,
    finishShift,
    refreshNotes: loadNotes,
  };
}
