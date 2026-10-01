import React, { useState } from 'react';
import {
  Compass,
  BookOpen,
  Cpu,
  User,
  Zap,
  LogOut,
  Menu,
  X,
  LogIn,
  Swords,
  Binary
} from 'lucide-react';

export default function Navbar({
  currentScreen = 'hero',
  onNavigate = () => { },
  user = null,
  userProgress = { xp: 300, completedLevels: [] },
  onSignOut = () => { }
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const xp = userProgress?.xp || 300;
  const isAuthed = !!user;

  const navItems = [
    { id: 'hero', label: 'Walkthrough', icon: Compass },
    { id: 'dashboard', label: 'Syllabus', icon: BookOpen },
    { id: 'lab', label: 'Lab', icon: Cpu },
    { id: 'algorithms', label: 'Algorithms', icon: Binary },
    { id: 'arena', label: 'Arena', icon: Swords },
    { id: 'profile', label: 'Dossier', icon: User },
  ];

  const handleNav = (screenId) => {
    onNavigate(screenId);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-3 sm:top-4 inset-x-0 z-50 flex justify-center pointer-events-none px-3 select-none">
      {/* Floating Island Capsule - Apple Glassmorphic Design */}
      <div className="relative pointer-events-auto h-11 sm:h-12 px-3.5 sm:px-4 flex items-center justify-between gap-3 sm:gap-4 rounded-full bg-slate-950/45 backdrop-blur-2xl border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-white/10 w-max max-w-[96vw] transition-all">
        {/* Specular Top Glare */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/20 via-transparent to-transparent pointer-events-none" />

        {/* Brand */}
        <button
          onClick={() => handleNav('hero')}
          className="relative z-10 h-7 flex items-center gap-2 group flex-shrink-0 pr-1 text-slate-100 hover:text-amber-300 transition-colors"
          title="Return to Hero Walkthrough"
        >
          <div className="w-6 h-6 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xs group-hover:border-amber-400/40 group-hover:scale-105 transition-all">
            <img
              src="/favicon.svg"
              alt="Quantum Quest"
              className="w-4 h-4 rounded object-contain"
            />
          </div>
          <span className="font-sans font-bold text-xs tracking-wider text-white/95 group-hover:text-amber-300 transition-colors">
            QUANTUM QUEST
          </span>
        </button>

        {/* Center Minimal Navigation Links — Apple Segmented Capsule */}
        <nav className="relative z-10 hidden md:flex items-center gap-0.5 bg-black/35 backdrop-blur-md px-1 py-0.5 rounded-full border border-white/10 h-7 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`h-6 px-3 rounded-full text-[11px] font-mono font-medium flex items-center justify-center transition-all duration-200 ${isActive
                    ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-400/40 shadow-[0_2px_10px_rgba(245,158,11,0.2),inset_0_1px_1px_rgba(255,255,255,0.25)] backdrop-blur-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: XP Pill + Integrated Cadet/SignOut Pill */}
        <div className="relative z-10 flex items-center gap-2 flex-shrink-0">

          {/* XP Pill */}
          <button
            onClick={() => handleNav('profile')}
            className="h-7 px-2.5 rounded-full bg-white/[0.06] hover:bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-mono text-amber-300 font-bold flex items-center justify-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:border-amber-400/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Current Cadet XP"
          >
            <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span>{xp}</span>
          </button>

          {/* Auth State */}
          {isAuthed || currentScreen === 'algorithms' ? (
            /* Integrated Cadet Pill with Internal Sign Out Button */
            <div className="h-7 pl-2.5 pr-2 rounded-full bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all">
              <button
                onClick={() => handleNav('profile')}
                className="text-[11px] font-mono font-medium text-slate-100 hover:text-white truncate max-w-[110px] flex items-center gap-1"
                title="Open Cadet Dossier"
              >
                <span>{user?.email?.split('@')[0] || 'cadet.demo'}</span>
                <span className="text-[10px] text-slate-300 font-sans">→</span>
              </button>

              {isAuthed && (
                <button
                  onClick={onSignOut}
                  className="w-4 h-4 rounded-full hover:bg-rose-500/25 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors ml-0.5"
                  title="Sign Out"
                >
                  <LogOut className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleNav('auth')}
              className="h-7 px-3 rounded-full text-[11px] font-sans font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow-[0_2px_12px_rgba(245,158,11,0.3)] active:scale-95 border border-amber-300/50"
            >
              <LogIn className="w-3 h-3" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(prev => !prev)}
            className="md:hidden h-7 w-7 rounded-full flex items-center justify-center text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer (Floating under capsule with Apple Frosted Glass) */}
      {mobileOpen && (
        <div className="pointer-events-auto absolute top-14 inset-x-4 max-w-xs mx-auto bg-slate-950/80 backdrop-blur-2xl border border-white/20 rounded-2xl p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] flex flex-col gap-1.5 md:hidden ring-1 ring-white/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-mono font-medium transition-all text-left ${isActive
                    ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-400/40 shadow-sm backdrop-blur-md'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
