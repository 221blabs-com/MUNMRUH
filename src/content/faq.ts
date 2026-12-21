import { EVENT, TEAM } from './event';
import { formatINR } from '@/lib/format';
import { DELEGATE_FEE, EARLY_BIRD, PER_DELEGATE_TOTAL, PLATFORM_FEE, REGULAR_FEE } from '@/lib/pricing';

export const FAQ = [
  {
    q: 'Who can take part?',
    a: `Students from every school and department of ${EVENT.campus}. The House seats ${EVENT.capacity} delegates; registration closes when the House is full.`,
  },
  {
    q: 'What do I get with the pass?',
    a: 'Every delegate gets a delegate kit, a hard-copy certificate of participation, and refreshments through the day — along with a seat for the full sitting and a personal QR pass.',
  },
  {
    q: 'Can I register on my own?',
    a: `Yes. Register on your own, or as a delegation of up to ${TEAM.max} members, at the same price per delegate. In a delegation, the first member is the leader and receives the receipt and all updates.`,
  },
  {
    q: 'How are parties assigned?',
    a: 'Your delegation chooses the party it wants to represent at registration. The Secretariat balances the Treasury and Opposition benches and announces bench allocation at the registration desk on the day.',
  },
  {
    q: 'Why is the Cockroach Janta Party listed separately?',
    a: "It is not one of the six ECI-recognised national parties. It is a youth-led satirical pressure movement, so it sits in the House as a movement bloc, not a recognised national party.",
  },
  {
    q: 'What does it cost?',
    a: `${EARLY_BIRD ? `Early bird: ${formatINR(DELEGATE_FEE)} per delegate (regular ${formatINR(REGULAR_FEE)}) + ${formatINR(PLATFORM_FEE)} platform fee, so ${formatINR(PER_DELEGATE_TOTAL)} in all` : `${formatINR(PER_DELEGATE_TOTAL)} per delegate`}, paid online through Razorpay (UPI, cards, netbanking). Every delegate gets a personal QR pass by email.`,
  },
  {
    q: 'What should I bring on the day?',
    a: 'Your QR pass (on your phone or printed) and your university ID. Arrive by 09:00 AM for kit handout and bench allocation.',
  },
  {
    q: 'Will I get attendance and a certificate?',
    a: 'The Club has requested duty leave for all registered delegates. Every delegate receives a hard-copy certificate of participation, presented with the Best Parliamentarian awards at the valedictory session.',
  },
  {
    q: 'Can I get a refund or transfer my pass?',
    a: 'Fees are non-refundable and passes are non-transferable. Each QR code is unique to the delegate named on it.',
  },
];
