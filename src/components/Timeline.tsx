import React from 'react';
import { ShiftNote } from '../types';
import { formatTime } from '../utils/date';
import { Trash2, AlertCircle, CheckCircle, Package, Layers, Bell, FileText } from 'lucide-react';

interface TimelineProps {
  notes: ShiftNote[];
  onDelete: (id: string) => void;
  onToggleReminder?: (id: string) => void;
  showDelete?: boolean;
}

export function Timeline({ notes, onDelete, onToggleReminder, showDelete = true }: TimelineProps) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-zinc-950 border border-zinc-900">
        <div className="p-4 bg-zinc-900 rounded-full text-zinc-600 mb-3">
          <FileText className="w-8 h-8" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-400">Belum Ada Catatan</h3>
        <p className="text-xs text-zinc-600 mt-1 max-w-[240px]">
          Tekan tombol di bawah untuk mencatat produksi, WIP, reminder, atau catatan penting.
        </p>
      </div>
    );
  }

  // Helper to render correct icon & styling for each type
  const getNoteStyle = (note: ShiftNote) => {
    switch (note.type) {
      case 'produksi':
        return {
          icon: <Package className="w-4 h-4 text-brand-lime" />,
          bgColor: 'bg-brand-lime/10',
          borderColor: 'border-brand-lime/20',
          accentColor: 'text-brand-lime',
          title: 'Produksi',
        };
      case 'wip':
        return {
          icon: <Layers className="w-4 h-4 text-indigo-400" />,
          bgColor: 'bg-indigo-500/10',
          borderColor: 'border-indigo-500/20',
          accentColor: 'text-indigo-400',
          title: 'Work In Progress (WIP)',
        };
      case 'reminder':
        return {
          icon: <Bell className="w-4 h-4 text-amber-400" />,
          bgColor: 'bg-amber-500/10',
          borderColor: 'border-amber-500/20',
          accentColor: 'text-amber-400',
          title: 'Reminder',
        };
      case 'catatan':
        return {
          icon: <FileText className="w-4 h-4 text-cyan-400" />,
          bgColor: 'bg-cyan-500/10',
          borderColor: 'border-cyan-500/20',
          accentColor: 'text-cyan-400',
          title: 'Catatan',
        };
    }
  };

  return (
    <div className="relative pl-5 border-l border-zinc-800 space-y-6 py-2 ml-3">
      {notes.map((note) => {
        const style = getNoteStyle(note);
        
        return (
          <div key={note.id} className="relative group">
            {/* Timeline point */}
            <div className={`absolute -left-[27px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-[#0c0c0c] transition-all ${
              note.type === 'produksi' ? 'border-brand-lime' :
              note.type === 'wip' ? 'border-indigo-500' :
              note.type === 'reminder' ? 'border-amber-500' : 'border-cyan-500'
            }`}>
              <div className={`h-1.5 w-1.5 rounded-full ${
                note.type === 'produksi' ? 'bg-brand-lime' :
                note.type === 'wip' ? 'bg-indigo-500' :
                note.type === 'reminder' ? 'bg-amber-500' : 'bg-cyan-500'
              }`} />
            </div>

            {/* Note Item Card */}
            <div className={`p-4 rounded-xl border ${style.bgColor} ${style.borderColor} text-zinc-100 flex items-start gap-3 transition-all`}>
              
              {/* Type Icon */}
              <div className="p-2.5 rounded-lg bg-[#0c0c0c] border border-zinc-800 flex-shrink-0">
                {style.icon}
              </div>

              {/* Main Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${style.accentColor}`}>
                    {style.title}
                  </span>
                  <span className="text-xs font-mono text-zinc-500 bg-black/60 px-2 py-0.5 rounded-md">
                    {formatTime(note.timestamp)}
                  </span>
                </div>

                {/* Contextual Render based on Category */}
                <div className="mt-2">
                  {note.type === 'produksi' && (
                    <div>
                      <div className="text-base font-bold text-white tracking-tight">
                        {note.part}
                      </div>
                      <div className="mt-1 flex items-baseline gap-1 text-sm font-semibold text-brand-lime font-mono">
                        {note.qty} <span className="text-xs text-zinc-550 font-normal">pcs</span>
                      </div>
                      {note.catatan && (
                        <p className="mt-1.5 text-xs text-zinc-400 italic bg-black/30 p-1.5 rounded-md border border-zinc-900/50">
                          "{note.catatan}"
                        </p>
                      )}
                    </div>
                  )}

                  {note.type === 'wip' && (
                    <div>
                      <div className="text-base font-bold text-white tracking-tight">
                        {note.part}
                      </div>
                      <div className={`mt-1 flex items-baseline gap-1 text-sm font-bold font-mono ${
                        note.operation === 'tambah' ? 'text-brand-lime' : 'text-rose-400'
                      }`}>
                        {note.operation === 'tambah' ? '+' : '-'}{note.qty}
                        <span className="text-xs text-zinc-550 font-normal ml-1">pcs WIP</span>
                      </div>
                    </div>
                  )}

                  {note.type === 'reminder' && (
                    <div>
                      <div className="flex items-start gap-2">
                        {onToggleReminder ? (
                          <button
                            type="button"
                            onClick={() => onToggleReminder(note.id)}
                            className="mt-0.5 flex-shrink-0 transition-colors"
                          >
                            {note.status === 'done' ? (
                              <CheckCircle className="w-5 h-5 text-brand-lime" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-zinc-650 hover:border-amber-400 transition-colors" />
                            )}
                          </button>
                        ) : (
                          <div className="mt-0.5">
                            {note.status === 'done' ? (
                              <CheckCircle className="w-5 h-5 text-brand-lime" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-amber-500" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h4 className={`text-sm font-semibold text-white leading-snug ${
                            note.status === 'done' ? 'line-through text-zinc-500 decoration-zinc-600' : ''
                          }`}>
                            {note.judul}
                          </h4>
                          {note.catatan && (
                            <p className={`text-xs text-zinc-400 mt-1 leading-relaxed ${
                              note.status === 'done' ? 'text-zinc-600' : ''
                            }`}>
                              {note.catatan}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {note.type === 'catatan' && (
                    <div>
                      <p className="text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed font-medium">
                        {note.isi}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Delete Button */}
              {showDelete && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Hapus catatan ini?')) {
                      onDelete(note.id);
                    }
                  }}
                  className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-colors self-center flex-shrink-0"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

            </div>
          </div>
        );
      })}
    </div>
  );
}
