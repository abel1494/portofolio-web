import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/portfolio/project-form";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) notFound();
  return <ProjectForm mode="edit" projectId={projectId} />;
}
