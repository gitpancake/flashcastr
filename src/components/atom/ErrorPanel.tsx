"use client";

interface ErrorPanelProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorPanel({ title = "SIGNAL LOST", message, onRetry }: ErrorPanelProps) {
  return (
    <div className="text-center py-12 ">
      <div className="text-danger text-lg">{title}</div>
      <div className="text-muted text-sm mt-2">{message}</div>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-[44px] mt-4 px-4 py-2 border border-foreground text-foreground text-xs hover:bg-foreground hover:text-background transition-colors"
      >
        RETRY
      </button>
    </div>
  );
}
