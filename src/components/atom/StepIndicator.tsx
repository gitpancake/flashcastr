interface StepIndicatorProps {
  current: number;
  labels: string[];
}

export const StepIndicator = ({ current, labels }: StepIndicatorProps) => {
  const total = labels.length;

  return (
    <div className="mb-4">
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuenow={current}
        aria-valuemax={total}
        aria-valuetext={`Step ${current} of ${total}: ${labels[current - 1]}`}
        aria-label="Setup progress"
        className="flex gap-1 mb-2"
      >
        {labels.map((label, index) => (
          <div key={label} className={`h-1 flex-1 ${index < current ? "bg-foreground" : "bg-border"}`} />
        ))}
      </div>
      <div className="text-foreground text-xs font-bold">{`STEP ${current} OF ${total}: ${labels[current - 1]}`}</div>
    </div>
  );
};
