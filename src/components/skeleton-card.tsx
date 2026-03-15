"use client";

export default function SkeletonCard() {
  return (
    <div className="bg-zinc-800 rounded-xl border border-zinc-700 p-5 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="h-4 w-28 bg-zinc-700 rounded" />
            <div className="h-5 w-10 bg-zinc-700 rounded-full" />
          </div>
          <div className="h-3 w-48 bg-zinc-700 rounded mt-2" />
        </div>
        <div className="h-6 w-10 bg-zinc-700 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="h-3 w-16 bg-zinc-700 rounded mb-1" />
            <div className="h-4 w-20 bg-zinc-700 rounded" />
          </div>
        ))}
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="h-3 w-20 bg-zinc-700 rounded" />
          <div className="h-3 w-12 bg-zinc-700 rounded" />
        </div>
        <div className="w-full bg-zinc-700 rounded-full h-1.5" />
      </div>
    </div>
  );
}
