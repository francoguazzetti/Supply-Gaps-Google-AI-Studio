import React, { useState } from 'react';
import { runAgent } from '../lib/agent';
import { Search, Loader2, CheckCircle2, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ChatUI() {
  const [query, setQuery] = useState('');
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [steps, setSteps] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [summary, setSummary] = useState<string>('');

  const handleInvestigate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isInvestigating) return;

    setIsInvestigating(true);
    setSteps([]);
    setResult(null);
    setSummary('');

    await runAgent(
      query,
      (step) => {
        setSteps((prev) => [...prev, step]);
      },
      (gapData, finalSummary) => {
        setResult(gapData);
        setSummary(finalSummary);
        setIsInvestigating(false);
      }
    );
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 space-y-6">
      <div className="flex-1 overflow-y-auto space-y-6 pb-24">
        {steps.length === 0 && !isInvestigating && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
            <Search className="w-12 h-12 opacity-20" />
            <p>Enter a product name to begin supply gap investigation.</p>
          </div>
        )}

        {steps.length > 0 && (
          <div className="space-y-4 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
            <h3 className="text-sm font-mono text-zinc-400 uppercase tracking-wider mb-4">Investigation Log</h3>
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-center space-x-3 text-sm font-mono">
                {idx === steps.length - 1 && isInvestigating ? (
                  <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500/50" />
                )}
                <span className={cn(
                  "text-zinc-300",
                  idx === steps.length - 1 && isInvestigating && "text-emerald-400"
                )}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        )}

        {result && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h2 className="text-xl font-semibold text-zinc-100">Gap Analysis Result</h2>
              <div className={cn(
                "px-3 py-1 rounded-full text-sm font-mono font-medium",
                result.gapIndex >= 7 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-zinc-800 text-zinc-400"
              )}>
                Index: {result.gapIndex}/10
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
                <div className="flex items-center space-x-2 text-zinc-400 mb-2">
                  <Activity className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase">Gap Score</span>
                </div>
                <div className="text-3xl font-light text-zinc-100">{result.gapIndex}</div>
              </div>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
                <div className="flex items-center space-x-2 text-zinc-400 mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase">Arbitrage Est.</span>
                </div>
                <div className="text-3xl font-light text-zinc-100">{result.arbitrage}%</div>
              </div>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/50">
                <div className="flex items-center space-x-2 text-zinc-400 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase">Demand Trend</span>
                </div>
                <div className="text-3xl font-light text-zinc-100">{result.demand}</div>
              </div>
            </div>

            <div className="bg-zinc-950/50 p-4 rounded-xl border border-zinc-800/50">
              <p className="text-sm text-zinc-300 leading-relaxed">{summary}</p>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleInvestigate} className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., Ergonomic Vertical Mouse"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-4 pl-4 pr-12 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono text-sm"
              disabled={isInvestigating}
            />
            <button
              type="submit"
              disabled={isInvestigating || !query.trim()}
              className="absolute right-2 p-2 bg-emerald-500 text-zinc-950 rounded-lg hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isInvestigating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
