import Link from "next/link";

export default function NotFound() {
  return <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center"><p className="text-xs font-semibold text-muted">S15 · 404</p><h1 className="text-2xl font-semibold">Page not found</h1><p className="max-w-md text-sm text-muted">The requested portfolio page does not exist or is outside your organization.</p><Link className="mt-3 text-sm font-semibold text-accent hover:underline" href="/dashboard">Return to dashboard</Link></main>;
}