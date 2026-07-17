import { ShiftNote } from '../types';

const DB_NAME = 'ShiftNotesDB';
const STORE_NAME = 'notes';
const DB_VERSION = 1;

class StorageService {
  private useLocalStorageFallback = false;

  constructor() {
    // Check if IndexedDB is available
    if (typeof window === 'undefined' || !window.indexedDB) {
      this.useLocalStorageFallback = true;
      console.warn('IndexedDB is not supported. Falling back to LocalStorage.');
    }
  }

  // Initialize IndexedDB
  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (this.useLocalStorageFallback) {
        reject(new Error('IndexedDB disabled or unsupported'));
        return;
      }

      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
          console.error('IndexedDB error:', event);
          this.useLocalStorageFallback = true;
          reject(request.error || new Error('Failed to open database'));
        };

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onupgradeneeded = (event) => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
      } catch (err) {
        console.error('IndexedDB exception:', err);
        this.useLocalStorageFallback = true;
        reject(err);
      }
    });
  }

  // Helper for LocalStorage fallback
  private getLocalStorageNotes(): ShiftNote[] {
    try {
      const data = localStorage.getItem(STORE_NAME);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('LocalStorage read error:', e);
      return [];
    }
  }

  private saveLocalStorageNotes(notes: ShiftNote[]): void {
    try {
      localStorage.setItem(STORE_NAME, JSON.stringify(notes));
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }

  // PUBLIC API

  /**
   * Get all notes (active and archived)
   */
  public async getNotes(): Promise<ShiftNote[]> {
    if (this.useLocalStorageFallback) {
      return this.getLocalStorageNotes();
    }

    try {
      const db = await this.initDB();
      return new Promise<ShiftNote[]>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
          // Sort descending by timestamp
          const notes = request.result as ShiftNote[];
          resolve(notes.sort((a, b) => b.timestamp - a.timestamp));
        };

        request.onerror = () => {
          reject(request.error || new Error('Failed to get notes'));
        };
      });
    } catch (err) {
      console.warn('DB error, using localStorage fallback for getNotes', err);
      return this.getLocalStorageNotes().sort((a, b) => b.timestamp - a.timestamp);
    }
  }

  /**
   * Save a single note
   */
  public async saveNote(note: ShiftNote): Promise<void> {
    if (this.useLocalStorageFallback) {
      const notes = this.getLocalStorageNotes();
      const index = notes.findIndex((n) => n.id === note.id);
      if (index > -1) {
        notes[index] = note;
      } else {
        notes.push(note);
      }
      this.saveLocalStorageNotes(notes);
      return;
    }

    try {
      const db = await this.initDB();
      return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(note);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(request.error || new Error('Failed to save note'));
        };
      });
    } catch (err) {
      console.warn('DB error, using localStorage fallback for saveNote', err);
      const notes = this.getLocalStorageNotes();
      const index = notes.findIndex((n) => n.id === note.id);
      if (index > -1) {
        notes[index] = note;
      } else {
        notes.push(note);
      }
      this.saveLocalStorageNotes(notes);
    }
  }

  /**
   * Delete a note by id
   */
  public async deleteNote(id: string): Promise<void> {
    if (this.useLocalStorageFallback) {
      const notes = this.getLocalStorageNotes();
      const filtered = notes.filter((n) => n.id !== id);
      this.saveLocalStorageNotes(filtered);
      return;
    }

    try {
      const db = await this.initDB();
      return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(request.error || new Error('Failed to delete note'));
        };
      });
    } catch (err) {
      console.warn('DB error, using localStorage fallback for deleteNote', err);
      const notes = this.getLocalStorageNotes();
      const filtered = notes.filter((n) => n.id !== id);
      this.saveLocalStorageNotes(filtered);
    }
  }

  /**
   * Archive all active (unarchived) notes
   */
  public async archiveActiveNotes(): Promise<void> {
    const notes = await this.getNotes();
    let updatedCount = 0;

    const updatedNotes = notes.map((note) => {
      if (!note.archived) {
        updatedCount++;
        return { ...note, archived: true };
      }
      return note;
    });

    if (updatedCount === 0) return;

    if (this.useLocalStorageFallback) {
      this.saveLocalStorageNotes(updatedNotes);
      return;
    }

    try {
      const db = await this.initDB();
      return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);

        // Put each updated note
        let errorOccurred = false;
        let completed = 0;
        const notesToUpdate = updatedNotes.filter((n) => n.archived && !notes.find(old => old.id === n.id)?.archived);

        if (notesToUpdate.length === 0) {
          resolve();
          return;
        }

        notesToUpdate.forEach((note) => {
          const req = store.put(note);
          req.onsuccess = () => {
            completed++;
            if (completed === notesToUpdate.length && !errorOccurred) {
              resolve();
            }
          };
          req.onerror = () => {
            errorOccurred = true;
            reject(req.error || new Error('Failed during archiving'));
          };
        });
      });
    } catch (err) {
      console.warn('DB error, using localStorage fallback for archiving', err);
      this.saveLocalStorageNotes(updatedNotes);
    }
  }
}

export const storageService = new StorageService();
