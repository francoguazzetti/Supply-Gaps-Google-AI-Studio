import React, { useEffect, useState } from 'react';
import { Activity, TrendingUp, DollarSign, Clock } from 'lucide-react';

export function PremiumFeed() {
  const [feed, setFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await fetch('/api/premium_feed');
        const data = await res.json();
        setFeed(data.reverse()); // Show newest first
      } catch (error) {
        console.error("Failed to fetch premium feed", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
    // Poll every 5 seconds
    const interval = setInterval(fetchFeed, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-500 font-mono text-sm">Loading Premium Feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">Premium Gaps Feed</h1>
          <p className="text-sm text-zinc-500 font-mono mt-1">Live opportunities with Index ≥ 7</p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-xs font-mono font-medium uppercase tracking-wider">Live</span>
        </div>
      </div>

      {feed.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-800 rounded-2xl">
          <p className="text-zinc-500 font-mono">No premium gaps detected yet.</p>
          <p className="text-zinc-600 text-sm mt-2">Run investigations in the Chat to populate this feed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feed.map((item) => (
            <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-emerald-500/30 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-medium text-zinc-100 group-hover:text-emerald-400 transition-colors">
                  {item.productName}
                </h3>
                <div className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded text-xs font-mono font-bold border border-emerald-500/20">
                  IDX {item.gapIndex}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/50">
                  <div className="flex items-center space-x-2 text-zinc-500 mb-1">
                    <DollarSign className="w-3 h-3" />
                    <span className="text-[10px] font-mono uppercase">Arbitrage</span>
                  </div>
                  <div className="text-xl font-light text-zinc-200">{item.arbitrage}%</div>
                </div>
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/50">
                  <div className="flex items-center space-x-2 text-zinc-500 mb-1">
                    <TrendingUp className="w-3 h-3" />
                    <span className="text-[10px] font-mono uppercase">Demand</span>
                  </div>
                  <div className="text-xl font-light text-zinc-200">{item.demand}</div>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-zinc-600 text-xs font-mono border-t border-zinc-800/50 pt-3">
                <Clock className="w-3 h-3" />
                <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
