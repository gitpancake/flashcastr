import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-4">
      <div className="text-center">
        <h2 className="text-green-400 font-invader text-lg mb-2">{">>> 404 NOT FOUND <<<"}</h2>
        <p className="text-gray-400 font-mono text-sm mb-4">This page does not exist.</p>
        <Link
          href="/"
          className="px-4 py-2 bg-transparent border border-green-400 text-green-400 font-invader text-xs hover:bg-green-400 hover:text-black transition-colors"
        >
          HOME
        </Link>
      </div>
    </div>
  );
}
