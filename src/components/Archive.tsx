import React, { useMemo, useState } from 'react';
import { ShiftNote } from '../types';
import { formatDate } from '../utils/date';
import { Timeline } from './Timeline';
import { Calendar, ChevronDown, ChevronRight, Archive as ArchiveIcon, Trash2 } from 'lucide-react';

interface ArchiveProps {
  notes: ShiftNote[];
  onDelete: (id: string) => void;
}

export function Archive({ notes, onDelete }: ArchiveProps) {
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});

  // Group notes by dateStr
  const groupedNotes = useMemo(() => {
    const groups: Record<string, ShiftNote[]> = {};
    
    // Filter only archived notes
    const archived = notes.filter((n) => n.archived);

    // Group them
    archived.forEach((note) => {
      if (!groups[note.dateStr]) {
        groups[note.dateStr] = [];
      }
      groups[note.dateStr].push(note);
    });

    // Sort dates descending
    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    return {
      dates: sortedDates,
      groups,
    };
  }, [notes]);

  // Toggle date section accordion
  const toggleDate = (dateStr: string) => {
    setExpandedDates((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr],
    }));
  };

  // Set first date to expanded by default on first load
  React.useEffect(() => {
    if (groupedNotes.dates.length > 0) {
      const firstDate = groupedNotes.dates[0];
      setExpandedDates((prev) => {
        if (Object.keys(prev).length === 0) {
          return { [firstDate]: true };
        }
        return prev;
      });
    }
  }, [groupedNotes.dates]);

  if (groupedNotes.dates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-brand-carbon border border-zinc-800 rounded-2xl">
        <div className="p-4 bg-brand-carbon-light rounded-full text-zinc-600 mb-3">
          <ArchiveIcon className="w-8 h-8" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-400">Arsip Masih Kosong</h3>
        <p className="text-xs text-zinc-600 mt-1 max-w-[240px]">
          Setelah selesai shift, data Anda akan diarsipkan secara otomatis dan muncul di halaman ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groupedNotes.dates.map((dateStr) => {
        const dayNotes = groupedNotes.groups[dateStr];
        const isExpanded = !!expandedDates[dateStr];
        const formatted = formatDate(dateStr);

        return (
          <div key={dateStr} className="bg-brand-carbon border border-zinc-800 rounded-2xl overflow-hidden transition-all">
            {/* Group Header */}
            <button
              type="button"
              onClick={() => toggleDate(dateStr)}
              className="w-full px-4 py-4 flex items-center justify-between text-left hover:bg-brand-carbon-light/40 active:bg-brand-carbon-light transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-brand-carbon-light border border-zinc-800 text-brand-lime">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    {formatted}
                  </h3>
                  <span className="text-[10px] font-mono text-zinc-500 font-semibold uppercase">
                    {dayNotes.length} Catatan
                  </span>
                </div>
              </div>
              <div className="text-zinc-500">
                {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </div>
            </button>

            {/* Group Timeline content */}
            {isExpanded && (
              <div className="px-4 pb-5 pt-2 border-t border-zinc-800/80 bg-brand-carbon">
                <Timeline 
                  notes={dayNotes} 
                  onDelete={onDelete} 
                  showDelete={true}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
