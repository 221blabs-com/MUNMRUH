/**
 * Pass pricing — shared by the UI and the server. The server recomputes the
 * total from the delegation size and never trusts an amount sent by the browser.
 *
 * Set NEXT_PUBLIC_DELEGATE_FEE / NEXT_PUBLIC_PLATFORM_FEE in .env (whole rupees).
 * NEXT_PUBLIC_ values are inlined at build time, so redeploy after changing them.
 */
const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
};

export const DELEGATE_FEE = num(process.env.NEXT_PUBLIC_DELEGATE_FEE, 149); // ₹ per delegate
export const PLATFORM_FEE = num(process.env.NEXT_PUBLIC_PLATFORM_FEE, 6); // ₹ Festora platform fee per pass
export const PER_DELEGATE_TOTAL = DELEGATE_FEE + PLATFORM_FEE;

/**
 * Regular (full) pass price. While DELEGATE_FEE is below it, the site shows the
 * early-bird offer with the regular price struck through. When early bird ends,
 * set NEXT_PUBLIC_DELEGATE_FEE to the regular price and the offer disappears.
 */
export const REGULAR_FEE = num(process.env.NEXT_PUBLIC_REGULAR_FEE, 200);
export const EARLY_BIRD = DELEGATE_FEE < REGULAR_FEE;
export const EARLY_BIRD_SAVING = EARLY_BIRD ? REGULAR_FEE - DELEGATE_FEE : 0;

export function quote(size: number) {
  const tickets = DELEGATE_FEE * size;
  const fees = PLATFORM_FEE * size;
  const total = tickets + fees;
  return { size, tickets, fees, total, totalPaise: total * 100 };
}
