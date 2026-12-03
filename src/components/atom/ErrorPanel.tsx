"use client";

interface ErrorPanelProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorPanel({ title = "SIGNAL LOST", message, onRetry }: ErrorPanelProps) {
  return (
    <div className="text-center py-12 font-mono">
      <div className="text-red-400 text-lg">{title}</div>
      <div className="text-gray-400 text-sm mt-2">{message}</div>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-[44px] mt-4 px-4 py-2 border border-green-400 text-green-400 text-xs hover:bg-green-400 hover:text-black transition-colors"
      >
        RETRY
      </button>
    </div>
  );
}
