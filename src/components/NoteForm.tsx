import React, { useState, useMemo, useEffect } from 'react';
import { NoteType, ShiftNote } from '../types';
import { Plus, Minus, Check, X, RotateCcw } from 'lucide-react';

interface NoteFormProps {
  onClose: () => void;
  onSubmit: (type: NoteType, payload: any) => Promise<any>;
  existingNotes: ShiftNote[];
}

export function NoteForm({ onClose, onSubmit, existingNotes }: NoteFormProps) {
  const [activeTab, setActiveTab] = useState<NoteType>('produksi');
  
  // Form fields
  const [part, setPart] = useState('');
  const [qty, setQty] = useState<number>(0);
  const [produksiCatatan, setProduksiCatatan] = useState('');
  
  // WIP specific
  const [wipOperation, setWipOperation] = useState<'tambah' | 'kurang'>('tambah');
  
  // Reminder specific
  const [reminderJudul, setReminderJudul] = useState('');
  const [reminderCatatan, setReminderCatatan] = useState('');
  
  // Catatan specific
  const [catatanIsi, setCatatanIsi] = useState('');

  // Extract recent parts for fast selection
  const recentParts = useMemo(() => {
    const parts = new Set<string>();
    for (const note of existingNotes) {
      if ('part' in note && note.part) {
        parts.add(note.part);
      }
      if (parts.size >= 6) break;
    }
    return Array.from(parts);
  }, [existingNotes]);

  // Handle Qty shortcuts
  const adjustQty = (amount: number) => {
    setQty((prev) => Math.max(0, prev + amount));
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let payload: any = {};
    
    if (activeTab === 'produksi') {
      if (!part.trim()) return;
      payload = { part, qty, catatan: produksiCatatan };
    } else if (activeTab === 'wip') {
      if (!part.trim()) return;
      payload = { part, qty, operation: wipOperation };
    } else if (activeTab === 'reminder') {
      if (!reminderJudul.trim()) return;
      payload = { judul: reminderJudul, catatan: reminderCatatan };
    } else if (activeTab === 'catatan') {
      if (!catatanIsi.trim()) return;
      payload = { isi: catatanIsi };
    }

    try {
      await onSubmit(activeTab, payload);
      onClose();
    } catch (err) {
      console.error('Error submitting note:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs md:justify-center md:items-center md:p-4">
      {/* Click outside to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      <div className="w-full max-w-lg rounded-t-2xl bg-brand-carbon border-t border-zinc-800 p-5 shadow-2xl text-white md:rounded-2xl md:border">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-lime animate-pulse"></span>
            Catat Kejadian Baru
          </h2>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs - Thumb Friendly Grid */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#0c0c0c] rounded-xl my-4">
          {(['produksi', 'wip', 'reminder', 'catatan'] as NoteType[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                // Reset qty contextually
                if (tab === 'produksi' || tab === 'wip') {
                  setQty(0);
                }
              }}
              className={`py-2.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-brand-carbon-light text-brand-lime shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab === 'produksi' ? 'Produksi' : tab === 'wip' ? 'WIP' : tab === 'reminder' ? 'Reminder' : 'Catatan'}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* TAB 1: PRODUKSI */}
          {activeTab === 'produksi' && (
            <div className="space-y-4">
              {/* Part Name */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Nama Part
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama part..."
                  value={part}
                  onChange={(e) => setPart(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime text-white placeholder-zinc-600 outline-hidden font-medium text-base"
                />
                
                {/* Recent Parts Shortcut Badge */}
                {recentParts.length > 0 && (
                  <div className="mt-2.5">
                    <span className="text-[10px] text-zinc-500 block mb-1">Sering dipakai:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {recentParts.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPart(p)}
                          className="px-2.5 py-1 text-xs rounded-lg bg-zinc-800 hover:bg-zinc-750 text-brand-lime font-medium border border-zinc-700/50 transition-all"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quantity Selector with Thumb Increments */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Jumlah (Qty)
                  </label>
                  <span className="text-xs text-brand-lime font-semibold font-mono">
                    {qty} pcs
                  </span>
                </div>
                
                {/* Main Qty Input Box */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => adjustQty(-10)}
                    className="p-3 bg-[#0c0c0c] hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all font-bold"
                  >
                    -10
                  </button>
                  <input
                    type="number"
                    min="0"
                    required
                    value={qty || ''}
                    onChange={(e) => setQty(Math.max(0, Number(e.target.value)))}
                    className="flex-1 text-center px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime text-white font-mono text-xl font-bold outline-hidden"
                    placeholder="0"
                  />
                  <button
                    type="button"
                    onClick={() => adjustQty(10)}
                    className="p-3 bg-[#0c0c0c] hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all font-bold"
                  >
                    +10
                  </button>
                </div>

                {/* Micro shortcuts - super quick click */}
                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  {[1, 5, 50, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => adjustQty(val)}
                      className="py-2 text-xs bg-zinc-800/60 hover:bg-zinc-800 rounded-lg text-zinc-300 font-medium border border-zinc-800/40"
                    >
                      +{val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Note */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Catatan Tambahan <span className="text-[10px] text-zinc-600">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Keterangan tambahan..."
                  value={produksiCatatan}
                  onChange={(e) => setProduksiCatatan(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-brand-lime focus:ring-1 focus:ring-brand-lime text-white placeholder-zinc-600 outline-hidden text-sm"
                />
              </div>
            </div>
          )}

          {/* TAB 2: WIP */}
          {activeTab === 'wip' && (
            <div className="space-y-4">
              {/* Part Name */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Nama Part
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama part..."
                  value={part}
                  onChange={(e) => setPart(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white placeholder-zinc-600 outline-hidden font-medium text-base"
                />
                
                {/* Recent Parts Shortcut Badge */}
                {recentParts.length > 0 && (
                  <div className="mt-2.5">
                    <span className="text-[10px] text-zinc-500 block mb-1">Sering dipakai:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {recentParts.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPart(p)}
                          className="px-2.5 py-1 text-xs rounded-lg bg-zinc-800 hover:bg-zinc-750 text-brand-lime font-medium border border-zinc-700/50 transition-all"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Operation (Tambah / Kurang) */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Tindakan WIP
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWipOperation('tambah')}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold border transition-all ${
                      wipOperation === 'tambah'
                        ? 'bg-brand-lime/15 border-brand-lime text-brand-lime'
                        : 'bg-[#0c0c0c] border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <Plus className="w-5 h-5" />
                    Tambah WIP
                  </button>
                  <button
                    type="button"
                    onClick={() => setWipOperation('kurang')}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold border transition-all ${
                      wipOperation === 'kurang'
                        ? 'bg-rose-500/15 border-rose-500 text-rose-400'
                        : 'bg-[#0c0c0c] border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <Minus className="w-5 h-5" />
                    Kurang WIP
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Jumlah (Qty)
                  </label>
                  <span className={`text-xs font-semibold font-mono ${wipOperation === 'tambah' ? 'text-brand-lime' : 'text-rose-400'}`}>
                    {wipOperation === 'tambah' ? '+' : '-'}{qty} pcs
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => adjustQty(-10)}
                    className="p-3 bg-[#0c0c0c] hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all font-bold"
                  >
                    -10
                  </button>
                  <input
                    type="number"
                    min="0"
                    required
                    value={qty || ''}
                    onChange={(e) => setQty(Math.max(0, Number(e.target.value)))}
                    className="flex-1 text-center px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white font-mono text-xl font-bold outline-hidden"
                    placeholder="0"
                  />
                  <button
                    type="button"
                    onClick={() => adjustQty(10)}
                    className="p-3 bg-[#0c0c0c] hover:bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all font-bold"
                  >
                    +10
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  {[1, 5, 50, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => adjustQty(val)}
                      className="py-2 text-xs bg-zinc-800/60 hover:bg-zinc-800 rounded-lg text-zinc-300 font-medium border border-zinc-800/40"
                    >
                      +{val}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REMINDER */}
          {activeTab === 'reminder' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Judul Reminder
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Actual Customer IKEA..."
                  value={reminderJudul}
                  onChange={(e) => setReminderJudul(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-white placeholder-zinc-600 outline-hidden font-medium text-base"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Isi Pengingat
                </label>
                <textarea
                  placeholder="Ketik instruksi/catatan pengingat disini..."
                  value={reminderCatatan}
                  onChange={(e) => setReminderCatatan(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-white placeholder-zinc-600 outline-hidden text-sm resize-none"
                />
              </div>
            </div>
          )}

          {/* TAB 4: CATATAN */}
          {activeTab === 'catatan' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Isi Catatan Lapangan
                </label>
                <textarea
                  required
                  placeholder="Tulis kejadian, kendala, atau penemuan penting di lantai produksi..."
                  value={catatanIsi}
                  onChange={(e) => setCatatanIsi(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-[#0c0c0c] rounded-xl border border-zinc-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-white placeholder-zinc-600 outline-hidden text-base resize-none"
                />
              </div>
            </div>
          )}

          {/* Submit Button - HUGE and Touch-Friendly */}
          <button
            type="submit"
            className="w-full mt-2 py-4 bg-brand-lime hover:bg-brand-lime/95 active:scale-[0.98] rounded-xl text-zinc-950 font-black text-base shadow-lg shadow-brand-lime/10 flex items-center justify-center gap-2 transition-all cursor-pointer border border-brand-lime/40"
          >
            <Check className="w-5 h-5 stroke-[2.5]" />
            Simpan Catatan
          </button>
        </form>
      </div>
    </div>
  );
}
