import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-4">
      <div className="text-center">
        <h2 className="text-foreground font-pixel text-lg mb-2">{">>> 404 NOT FOUND <<<"}</h2>
        <p className="text-muted text-sm mb-4">This page does not exist.</p>
        <Link
          href="/"
          className="px-4 py-2 bg-transparent border border-foreground text-foreground font-pixel text-xs hover:bg-foreground hover:text-background transition-colors"
        >
          HOME
        </Link>
      </div>
    </div>
  );
}
