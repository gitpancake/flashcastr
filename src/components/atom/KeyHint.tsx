export function KeyHint({ keyName }: { keyName: string }) {
  return <span className="[@media(hover:none)]:hidden">[{keyName}] </span>;
}
