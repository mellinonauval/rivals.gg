import type { Metadata } from "next";
import { ClassCompare } from "@/components/meta/ClassCompare";
import { CLASSES } from "@/lib/meta";

export const metadata: Metadata = { title: "Classes", description: "Light, Medium and Heavy compared, with loadouts for each." };

export default function ClassesPage({ searchParams }: { searchParams: { class?: string } }) {
  const start = CLASSES.find((c) => c.id === searchParams.class?.toUpperCase())?.id ?? "MEDIUM";
  return <ClassCompare key={start} start={start} />;
}
