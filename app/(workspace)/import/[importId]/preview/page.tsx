import { ImportPreviewLive } from "@/components/import-preview-live";

export default async function ImportPreviewPage({ params }: { params: Promise<{ importId: string }> }) {
  const { importId } = await params;
  return <ImportPreviewLive importId={decodeURIComponent(importId)} />;
}