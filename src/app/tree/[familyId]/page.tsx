import { Metadata } from "next";
import { TreeCanvas } from "@/src/features/tree/components/TreeCanvas";

interface TreePageProps {
  params: Promise<{ familyId: string }>;
}

export const metadata: Metadata = {
  title: "Cây Gia Phả",
  description: "Phả hệ trực quan dòng họ",
};

export default async function TreePage({ params }: TreePageProps) {
  const { familyId } = await params;
  return <TreeCanvas familyId={familyId} />;
}
