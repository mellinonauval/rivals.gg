import { KineticText } from "@/components/motion/KineticText";

export function MetaTitle({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="led bg-studio text-white">
      <div className="wrap flex flex-wrap items-end justify-between gap-6 py-10">
        <KineticText rest={115} className="d text-[clamp(2.6rem,7vw,8rem)]">{title}</KineticText>
        <p className="pb-3 text-xl font-semibold">{children}</p>
      </div>
    </div>
  );
}
