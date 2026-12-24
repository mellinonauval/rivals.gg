import { KineticText } from "@/components/motion/KineticText";

/** Slim page title: name on the left, the key to reading the page on the right. */
export function MetaHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="led bg-studio text-white">
      <div className="wrap grid items-end gap-x-16 gap-y-5 py-8 md:grid-cols-[auto_minmax(0,1fr)] md:py-10">
        <KineticText rest={115} className="d text-[clamp(2.6rem,7vw,8rem)]">{title}</KineticText>
        <div className="md:justify-self-end md:pb-3 md:text-right">
          <p className="max-w-[56ch] text-lg font-semibold">{children}</p>
          <SampleNote className="mt-1" />
        </div>
      </div>
    </div>
  );
}

export function SampleNote({ className = "" }: { className?: string }) {
  return <p className={className}>Sample numbers until match data for THE FINALS is available.</p>;
}
