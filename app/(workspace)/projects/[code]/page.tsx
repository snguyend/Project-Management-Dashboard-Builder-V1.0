import { ProjectDetailLive } from "@/components/project-detail-live";

export default async function ProjectDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <ProjectDetailLive code={decodeURIComponent(code)} />;
}