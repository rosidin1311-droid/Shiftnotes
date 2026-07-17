import React, { useState } from 'react';
import { useShiftNotes } from './hooks/useShiftNotes';
import { NoteForm } from './components/NoteForm';
import { Timeline } from './components/Timeline';
import { Archive } from './components/Archive';
import { Search } from './components/Search';
import { formatDate } from './utils/date';
import { 
  Plus, 
  ClipboardCheck, 
  Archive as ArchiveIcon, 
  Search as SearchIcon, 
  LogOut, 
  AlertCircle,
  Package,
  Layers,
  Bell,
  FileText
} from 'lucide-react';

type TabType = 'today' | 'archive' | 'search';

export default function App() {
  const {
    notes,
    activeNotes,
    stats,
    isLoading,
    addNote,
    toggleReminderStatus,
    deleteNote,
    finishShift
  } = useShiftNotes();

  const [activeTab, setActiveTab] = useState<TabType>('today');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Get current local date string (for top display)
  const todayStr = React.useMemo(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const handleFinishShift = async () => {
    if (activeNotes.length === 0) {
      alert('Tidak ada catatan aktif di shift ini untuk diarsipkan.');
      return;
    }
    const confirmFinish = window.confirm(
      'Selesaikan shift sekarang?\n\nSemua catatan hari ini akan dipindahkan ke Arsip dan halaman utama akan kosong.'
    );
    if (confirmFinish) {
      await finishShift();
      alert('Shift selesai! Catatan telah dipindahkan ke Arsip.');
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col font-sans antialiased selection:bg-brand-lime selection:text-black pb-24">
      
      {/* Top Header - Bento Header Block */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/85 backdrop-blur-md px-4 py-4 safe-top">
        <div className="max-w-md mx-auto">
          {/* Header Bento Tile */}
          <div className="bg-brand-carbon border border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-center shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black tracking-tighter text-brand-lime">
                  ShiftNotes
                </h1>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5">
                  Capture First, Input Later
                </p>
              </div>
              
              {/* Tab Selector Pill Inside Header Bento */}
              <div className="flex items-center gap-1 bg-[#0f0f0f] p-1 rounded-xl border border-zinc-800/60">
                <button
                  type="button"
                  onClick={() => setActiveTab('today')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'today'
                      ? 'bg-brand-carbon-light text-brand-lime'
                      : 'text-zinc-550'
                  }`}
                >
                  Shift
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('archive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'archive'
                      ? 'bg-brand-carbon-light text-brand-lime'
                      : 'text-zinc-550'
                  }`}
                >
                  Arsip
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('search')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'search'
                      ? 'bg-brand-carbon-light text-brand-lime'
                      : 'text-zinc-550'
                  }`}
                >
                  Cari
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-1">
        
        {/* TAB 1: TODAY'S SHIFT */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            
            {/* Stats Header Bento Row */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Date Box Bento Card */}
              <div className="bg-brand-carbon border border-zinc-800 rounded-2xl p-4.5 flex flex-col justify-center items-center text-center">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Hari Ini</span>
                <span className="text-sm font-bold text-zinc-100 tracking-tight">
                  {formatDate(todayStr)}
                </span>
              </div>
              
              {/* Notes Counter Bento Card */}
              <div className="bg-brand-carbon border border-zinc-800 rounded-2xl p-4.5 flex flex-col justify-center items-center text-center">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Catatan</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-brand-lime font-mono">
                    {stats.totalNotesToday}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">Aktif</span>
                </div>
              </div>
            </div>

            {/* Micro Breakdown Bento Strip */}
            {stats.totalNotesToday > 0 && (
              <div className="grid grid-cols-4 gap-2 bg-brand-carbon border border-zinc-800 p-3 rounded-2xl text-center text-[10px] font-bold uppercase tracking-wider">
                <div className="flex flex-col items-center justify-center p-1 bg-[#0f0f0f] rounded-xl border border-zinc-800/40">
                  <span className="text-brand-lime text-base font-mono">{stats.produksiCount}</span>
                  <span className="text-[9px] text-zinc-500 mt-0.5">Prod</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-[#0f0f0f] rounded-xl border border-zinc-800/40">
                  <span className="text-indigo-450 text-base font-mono">{stats.wipCount}</span>
                  <span className="text-[9px] text-zinc-500 mt-0.5">WIP</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-[#0f0f0f] rounded-xl border border-zinc-800/40">
                  <span className="text-amber-450 text-base font-mono">{stats.reminderCount}</span>
                  <span className="text-[9px] text-zinc-500 mt-0.5">Rem</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-[#0f0f0f] rounded-xl border border-zinc-800/40">
                  <span className="text-cyan-450 text-base font-mono">{stats.catatanCount}</span>
                  <span className="text-[9px] text-zinc-500 mt-0.5">Note</span>
                </div>
              </div>
            )}

            {/* BIG BENTO ACTION BUTTON - CATAT */}
            <button
              id="btn-catat-utama"
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="w-full bg-brand-lime hover:bg-brand-lime/90 active:scale-95 transition-all rounded-3xl flex flex-col items-center justify-center p-6 text-zinc-950 shadow-2xl shadow-brand-lime/10 cursor-pointer border border-brand-lime/50"
            >
              <div className="w-14 h-14 bg-black/10 rounded-full flex items-center justify-center text-3xl font-black mb-2">
                +
              </div>
              <p className="text-2xl font-black uppercase tracking-tighter">CATAT KEJADIAN</p>
              <p className="text-zinc-900/60 font-bold text-[10px] uppercase tracking-widest mt-1">Input Maksimal 5 Detik</p>
            </button>

            {/* Timeline Section - Framed inside Bento Container */}
            <div className="bg-brand-carbon border border-zinc-800 rounded-3xl p-5.5 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                <h2 className="text-lg font-bold tracking-tight text-white">Timeline Shift</h2>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider bg-[#0f0f0f] px-2 py-1 rounded-md border border-zinc-800/50">
                  Hari Ini
                </span>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center py-12 text-zinc-550">
                  <span className="text-xs font-bold animate-pulse">Memuat data...</span>
                </div>
              ) : (
                <Timeline
                  notes={activeNotes}
                  onDelete={deleteNote}
                  onToggleReminder={toggleReminderStatus}
                  showDelete={true}
                />
              )}
            </div>

            {/* FINISH SHIFT BENTO SECTION */}
            {activeNotes.length > 0 && (
              <div className="bg-brand-carbon border border-zinc-800 rounded-3xl p-5.5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Akhir Kerja</p>
                  <h3 className="text-base font-bold text-white mt-1">Selesai input data ke PC?</h3>
                  <p className="text-xs text-zinc-550 mt-0.5">Semua catatan hari ini akan dipindahkan ke Arsip.</p>
                </div>
                <button
                  type="button"
                  onClick={handleFinishShift}
                  className="w-full py-3.5 bg-zinc-100 hover:bg-white text-zinc-950 rounded-2xl font-black uppercase tracking-tight text-sm transition-all active:scale-95"
                >
                  Selesai Shift & Arsipkan
                </button>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: ARCHIVE */}
        {activeTab === 'archive' && (
          <div className="space-y-4">
            {/* Header Bento Tile for Archive */}
            <div className="bg-brand-carbon border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-lg font-extrabold text-white tracking-tight">Arsip Catatan</h2>
              <p className="text-xs text-zinc-550 mt-0.5">Catatan dari shift-shift sebelumnya yang telah ditutup.</p>
            </div>
            
            <Archive 
              notes={notes} 
              onDelete={deleteNote} 
            />
          </div>
        )}

        {/* TAB 3: SEARCH */}
        {activeTab === 'search' && (
          <div className="space-y-4">
            {/* Header Bento Tile for Search */}
            <div className="bg-brand-carbon border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-lg font-extrabold text-white tracking-tight">Cari Kejadian</h2>
              <p className="text-xs text-zinc-550 mt-0.5">Temukan riwayat catatan aktif maupun arsip dengan cepat.</p>
            </div>

            <Search 
              notes={notes} 
              onDelete={deleteNote} 
              onToggleReminder={toggleReminderStatus}
            />
          </div>
        )}

      </main>

      {/* Floating Action Button - Quick Add anywhere */}
      {activeTab !== 'today' && (
        <button
          id="btn-catat-float"
          type="button"
          onClick={() => {
            setActiveTab('today');
            setIsFormOpen(true);
          }}
          className="fixed right-6 bottom-6 z-35 p-4 bg-brand-lime hover:bg-brand-lime/90 text-zinc-950 rounded-full shadow-2xl transition-all active:scale-95 border border-brand-lime/50"
          title="Catat Baru"
        >
          <Plus className="w-6 h-6 stroke-[3.5]" />
        </button>
      )}

      {/* Note Creation Modal Overlay */}
      {isFormOpen && (
        <NoteForm
          onClose={() => setIsFormOpen(false)}
          onSubmit={addNote}
          existingNotes={notes}
        />
      )}

    </div>
  );
}
