import React, { useState, useMemo } from 'react';
import { ShiftNote } from '../types';
import { Timeline } from './Timeline';
import { Search as SearchIcon, X, HelpCircle, CornerDownRight } from 'lucide-react';
import { formatDate } from '../utils/date';

interface SearchProps {
  notes: ShiftNote[];
  onDelete: (id: string) => void;
  onToggleReminder: (id: string) => void;
}

export function Search({ notes, onDelete, onToggleReminder }: SearchProps) {
  const [query, setQuery] = useState('');

  // Instant filtering
  const filteredNotes = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    return notes.filter((note) => {
      // Search based on Part name or Isi Catatan (any text field)
      if (note.type === 'produksi') {
        return (
          note.part.toLowerCase().includes(trimmed) ||
          (note.catatan && note.catatan.toLowerCase().includes(trimmed))
        );
      }
      if (note.type === 'wip') {
        return note.part.toLowerCase().includes(trimmed);
      }
      if (note.type === 'reminder') {
        return (
          note.judul.toLowerCase().includes(trimmed) ||
          note.catatan.toLowerCase().includes(trimmed)
        );
      }
      if (note.type === 'catatan') {
        return note.isi.toLowerCase().includes(trimmed);
      }
      return false;
    });
  }, [query, notes]);

  return (
    <div className="space-y-4">
      {/* Search Input Box */}
      <div className="relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-zinc-500">
          <SearchIcon className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari part atau isi catatan..."
          className="w-full pl-12 pr-12 py-4 bg-[#0c0c0c] rounded-2xl border border-zinc-800 text-white placeholder-zinc-550 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime outline-hidden font-medium text-base shadow-sm"
          autoFocus
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute inset-y-0 right-4 flex items-center text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Info Badge */}
      {!query && (
        <div className="p-4 rounded-2xl bg-brand-carbon border border-zinc-800 flex gap-3 text-zinc-500">
          <HelpCircle className="w-5 h-5 text-zinc-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-zinc-400">Pencarian Cepat Lapangan</p>
            <p>Masukkan kata kunci nama part, kode WIP, judul pengingat, atau isi catatan produksi untuk melihat kecocokan instan.</p>
          </div>
        </div>
      )}

      {/* Results Container */}
      {query && (
        <div className="mt-2 space-y-4">
          <div className="flex items-center justify-between text-zinc-500 text-xs px-1">
            <span>Ditemukan: <strong>{filteredNotes.length}</strong> hasil</span>
            {filteredNotes.length > 0 && <span className="text-[10px] uppercase font-bold tracking-wider text-brand-lime">Kecocokan Instan</span>}
          </div>

          {filteredNotes.length > 0 ? (
            <div className="bg-brand-carbon border border-zinc-800 rounded-2xl p-4">
              {/* Render results with Date sub-context where possible */}
              <div className="space-y-4">
                {/* For Search Results, we can group or just list with simple labels */}
                {filteredNotes.map((note) => (
                  <div key={note.id} className="border-b border-zinc-800/80 last:border-0 pb-4 last:pb-0 pt-2 first:pt-0">
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-semibold mb-2">
                      <span>{formatDate(note.dateStr)}</span>
                      {note.archived && (
                        <>
                          <span>•</span>
                          <span className="text-zinc-400 uppercase text-[9px] bg-brand-carbon-light px-1.5 py-0.5 rounded-sm">TERARSIP</span>
                        </>
                      )}
                    </div>
                    <Timeline 
                      notes={[note]} 
                      onDelete={onDelete} 
                      onToggleReminder={onToggleReminder}
                      showDelete={true}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-brand-carbon border border-zinc-800">
              <div className="p-4 bg-brand-carbon-light rounded-full text-zinc-600 mb-3">
                <SearchIcon className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-400">Pencarian Tidak Ditemukan</h3>
              <p className="text-xs text-zinc-600 mt-1 max-w-[200px]">
                Coba ketik kata kunci lain yang sesuai dengan part atau catatan Anda.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
