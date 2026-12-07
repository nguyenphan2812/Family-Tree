import { Metadata } from "next";
import { TreeCanvas } from "@/src/features/tree/components/TreeCanvas";
import { getLocaleMetadata } from "@/src/i18n/metadata";

interface TreePageProps {
  params: Promise<{ familyId: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getLocaleMetadata();
  return {
    title: meta.treeTitle,
    description: meta.treeDescription,
  };
}

export default async function TreePage({ params }: TreePageProps) {
  const { familyId } = await params;
  return <TreeCanvas familyId={familyId} />;
}
