"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-4">
      <div className="text-center">
        <h2 className="text-red-400 font-invader text-lg mb-2">{">>> SYSTEM ERROR <<<"}</h2>
        <p className="text-gray-400 font-mono text-sm mb-4">Something went wrong. Try again.</p>
        <button
          onClick={reset}
          className="min-h-[44px] px-4 py-2 bg-transparent border border-red-400 text-red-400 font-invader text-xs hover:bg-red-400 hover:text-black transition-colors"
        >
          RETRY
        </button>
      </div>
    </div>
  );
}
