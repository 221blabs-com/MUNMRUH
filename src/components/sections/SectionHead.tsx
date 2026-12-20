import { MaskedLines, Reveal, LineDraw } from '@/components/ui/Reveal';

export function SectionHead({ index, eyebrow, title, lede }: { index: string; eyebrow: string; title: React.ReactNode[]; lede?: React.ReactNode }) {
  return (
    <div>
      <LineDraw className="mb-10" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
        <Reveal className="lg:col-span-3" x={-16} y={0}>
          <p className="label text-brass">
            <span className="text-muted">{index} /</span> {eyebrow}
          </p>
        </Reveal>
        <div className="lg:col-span-9">
          <h2 className="font-display text-headline">
            <MaskedLines lines={title} />
          </h2>
          {lede ? (
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-[58ch] text-lede text-ivory/80">{lede}</p>
            </Reveal>
          ) : null}
        </div>
      </div>
    </div>
  );
}
