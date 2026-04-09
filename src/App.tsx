import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import { ChatUI } from './components/ChatUI';
import { PremiumFeed } from './components/PremiumFeed';
import { Terminal, Activity } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
        <nav className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Terminal className="w-5 h-5 text-zinc-950" />
              </div>
              <span className="font-mono font-bold tracking-tight text-lg">SUPPLY<span className="text-emerald-500">GAPS</span></span>
            </div>
            <div className="flex space-x-1">
              <NavLink
                to="/"
                className={({ isActive }) => cn(
                  "px-4 py-2 rounded-md text-sm font-mono transition-colors",
                  isActive ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                )}
              >
                Investigate
              </NavLink>
              <NavLink
                to="/premium"
                className={({ isActive }) => cn(
                  "px-4 py-2 rounded-md text-sm font-mono transition-colors flex items-center space-x-2",
                  isActive ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                )}
              >
                <Activity className="w-4 h-4" />
                <span>Premium Feed</span>
              </NavLink>
            </div>
          </div>
        </nav>

        <main className="h-[calc(100vh-3.5rem)]">
          <Routes>
            <Route path="/" element={<ChatUI />} />
            <Route path="/premium" element={<PremiumFeed />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
