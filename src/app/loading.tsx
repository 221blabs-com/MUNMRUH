import { FestoraLoader } from '@/components/brand/FestoraLoader';

export default function Loading() {
  return (
    <div className="grid min-h-[100svh] place-items-center pt-[var(--header-h)]">
      <FestoraLoader label="Opening the House" />
    </div>
  );
}
