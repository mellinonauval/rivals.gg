export function MetaHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-studio text-white">
      <div className="wrap pb-12 pt-12 md:pb-16 md:pt-20">
        <h1 className="d text-[clamp(2.6rem,7vw,6.5rem)] [font-stretch:130%]">{title}</h1>
        <p className="mt-4 max-w-[52ch] text-lg">{children}</p>
        <SampleNote />
      </div>
    </div>
  );
}

function SampleNote() {
  return (
    <p className="mt-6 inline-block bg-ink px-4 py-2.5 text-white">
      Sample numbers. Real stats go here once match data for THE FINALS is available.
    </p>
  );
}
