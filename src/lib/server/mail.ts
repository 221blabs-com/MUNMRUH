import nodemailer from 'nodemailer';
import { optionalEnv, env, isConfigured } from './env';
import type { Registration, Delegate } from './registrations';
import { ticketUrl } from './tickets';
import { brandedQrPng } from './qr';
import { SITE_URL } from '@/lib/config';
import { AGENDA, EVENT, INCLUSIONS, partyById } from '@/content/event';
import { DELEGATE_FEE, PLATFORM_FEE } from '@/lib/pricing';

/**
 * Transactional mail: Resend's REST API first (same as the other Festora events);
 * if Resend is unset or a send fails, SMTP (Brevo relay by default, or Gmail).
 */
type Attachment = { filename: string; content: string; content_id?: string };

const FROM = () => optionalEnv('MAIL_FROM', 'Festora · Youth Policy Conclave <festora@221blabs.com>');
export const SUPPORT_EMAIL = () => optionalEnv('SUPPORT_EMAIL', EVENT.email);

const hasResend = () => isConfigured('RESEND_API_KEY');
const hasSmtp = () => isConfigured('SMTP_USER', 'SMTP_PASS');

async function sendViaResend(to: string | string[], subject: string, html: string, attachments: Attachment[]) {
  const res = await fetch(`${process.env.RESEND_API_BASE || 'https://api.resend.com'}/emails`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM(), to, subject, html, text: toText(html), reply_to: SUPPORT_EMAIL(), attachments }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

async function sendViaSMTP(to: string | string[], subject: string, html: string, attachments: Attachment[]) {
  const port = Number(optionalEnv('SMTP_PORT', '587'));
  const transporter = nodemailer.createTransport({
    host: optionalEnv('SMTP_HOST', 'smtp-relay.brevo.com'),
    port,
    secure: port === 465,
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
  });
  await transporter.sendMail({
    from: optionalEnv('SMTP_FROM', FROM()),
    to,
    subject,
    html,
    text: toText(html),
    replyTo: SUPPORT_EMAIL(),
    attachments: attachments.map((a) => ({ filename: a.filename, content: Buffer.from(a.content, 'base64'), cid: a.content_id })),
  });
}

async function send(to: string | string[], subject: string, html: string, attachments: Attachment[] = []) {
  if (hasResend()) {
    try {
      await sendViaResend(to, subject, html, attachments);
      return;
    } catch (err) {
      if (!hasSmtp()) throw err;
      console.error('[mail] Resend failed, falling back to SMTP', err);
    }
  } else if (!hasSmtp()) {
    throw new Error('No mail provider configured: set RESEND_API_KEY or SMTP_USER/SMTP_PASS');
  }
  await sendViaSMTP(to, subject, html, attachments);
}

/** Plain-text part for every mail, derived from the HTML (spam filters and text-only clients want one). */
function toText(html: string) {
  return html
    .replace(/<head[\s\S]*?<\/head>/i, '')
    .replace(/<div style="display:none[\s\S]*?<\/div>/i, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, t: string) => {
      const label = t.replace(/<[^>]+>/g, '').trim();
      return label && !href.startsWith('mailto:') ? `${label}: ${href}` : label;
    })
    .replace(/<img [^>]*alt="([^"]*)"[^>]*>/gi, (_, alt: string) => (alt.startsWith('QR pass') ? `[${alt} — attached as an image]` : ''))
    .replace(/<(br|\/p|\/div|\/tr|\/h1|\/li)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<\/td>/gi, '  ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;/g, '·')
    .replace(/&#8377;/g, '₹')
    .replace(/&times;/g, '×')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ---------- template ---------- */

const C = { bg: '#08170f', panel: '#0f2a20', panelHi: '#143a2c', rule: '#24493b', ivory: '#f2ead8', brass: '#d4af5f', saffron: '#ec8a3f', muted: '#9bb0a5' };

const inr = (n: number) => `&#8377;${new Intl.NumberFormat('en-IN').format(n)}`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const mono = "'Courier New',Courier,monospace";
const serif = "Georgia,'Times New Roman',serif";

function badge(text: string, tone: 'ok' | 'notice' | 'neutral') {
  const color = tone === 'ok' ? C.brass : tone === 'notice' ? C.saffron : C.muted;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px auto 0"><tr><td style="border:1px solid ${color};padding:6px 16px">
  <span style="font-family:${mono};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${color}">${text}</span></td></tr></table>`;
}

function layout(title: string, body: string, b?: { text: string; tone: 'ok' | 'notice' | 'neutral' }, preheader = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:${C.bg};font-family:Helvetica,Arial,sans-serif;color:${C.ivory}">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${C.panel};border:1px solid ${C.rule}">
<tr><td style="height:4px;line-height:4px;font-size:1px;background:${C.saffron}">&nbsp;</td></tr>
<tr><td style="height:2px;line-height:2px;font-size:1px;background:${C.ivory}">&nbsp;</td></tr>
<tr><td style="height:4px;line-height:4px;font-size:1px;background:#1f7a4d">&nbsp;</td></tr>
<tr><td style="padding:18px 32px;border-bottom:1px solid ${C.rule};background:${C.bg}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle"><a href="${SITE_URL}" style="text-decoration:none;border:0"><img src="${SITE_URL}/brand/festora-mark-green.png" width="26" height="29" alt="" style="display:inline-block;vertical-align:middle;border:0;margin-right:10px"><img src="${SITE_URL}/brand/festora-wordmark-brass.png" width="102" height="18" alt="Festora" style="display:inline-block;vertical-align:middle;border:0"></a></td>
    <td align="right" style="vertical-align:middle;font-family:${mono};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${C.muted}">presents</td>
  </tr></table>
</td></tr>
<tr><td align="center" style="padding:30px 32px 24px;border-bottom:1px solid ${C.rule}">
  <img src="${SITE_URL}/mun/mru-mun-logo-email.png" width="56" height="56" alt="MRU MUN Club" style="display:block;margin:0 auto 14px;border:0">
  <div style="font-family:${serif};font-size:24px;letter-spacing:1px;color:${C.ivory}">${esc(EVENT.name)}</div>
  <div style="margin-top:8px;font-family:${mono};font-size:10.5px;letter-spacing:2.5px;text-transform:uppercase;color:${C.brass}">${esc(EVENT.kind)} &middot; ${esc(EVENT.dateShort)}</div>
  ${b ? badge(b.text, b.tone) : ''}
</td></tr>
<tr><td style="padding:32px">${body}</td></tr>
<tr><td style="padding:22px 32px;border-top:1px solid ${C.rule};font-size:12px;line-height:1.6;color:${C.muted}">
  <span style="color:${C.ivory}">Festora</span> &middot; event platform by 221B Labs &middot; on behalf of ${esc(EVENT.host)}, ${esc(EVENT.secretariat)}<br>
  Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL()}" style="color:${C.brass}">${SUPPORT_EMAIL()}</a>
</td></tr></table></td></tr></table></body></html>`;
}

const h1 = (t: string) => `<h1 style="margin:0 0 12px;font-family:${serif};font-weight:400;font-size:30px;line-height:1.15;color:${C.ivory}">${t}</h1>`;
const label = (t: string) => `<div style="font-family:${mono};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.brass};margin:0 0 6px">${t}</div>`;
const p = (t: string) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${C.ivory}">${t}</p>`;
const button = (href: string, t: string) =>
  `<a href="${href}" style="display:inline-block;background:${C.brass};color:${C.bg};text-decoration:none;font-family:${mono};font-size:12px;letter-spacing:2px;text-transform:uppercase;padding:14px 22px">${t}</a>`;

function card(title: string, inner: string, accent = false) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${accent ? C.panelHi : C.bg};border:1px solid ${accent ? C.brass : C.rule};margin:0 0 20px">
<tr><td style="padding:14px 20px 10px;border-bottom:1px solid ${C.rule}">${label(title)}</td></tr>
<tr><td style="padding:18px 20px 20px">${inner}</td></tr></table>`;
}

function kv(rows: Array<[string, string]>) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows.map(([k, v]) => `<tr><td style="padding:5px 0;font-size:12px;color:${C.muted};width:130px;text-transform:uppercase;letter-spacing:0.5px;vertical-align:top">${k}</td><td style="padding:5px 0;font-size:13.5px;color:${C.ivory}">${v}</td></tr>`).join('')}
</table>`;
}

function notice(title: string, items: string[]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-left:3px solid ${C.saffron};background:${C.bg};padding:16px 20px">
  ${label(title)}
  <ul style="margin:8px 0 0;padding-left:18px">${items.map((it) => `<li style="margin-bottom:6px;font-size:13px;line-height:1.6;color:#d6dccf">${it}</li>`).join('')}</ul>
</td></tr></table>`;
}

const partyName = (id: string) => {
  const p = partyById(id);
  return p ? `${p.name} (${p.abbr})` : id;
};

const eventCard = () =>
  card(
    'The sitting',
    kv([
      ['Date', `${EVENT.day}, ${EVENT.date}`],
      ['Time', EVENT.time],
      ['Venue', `${EVENT.venue}, ${EVENT.campus}`],
      ['Report by', '09:00 AM — registration, kit handout &amp; bench allocation'],
    ]),
  );

const agendaCard = () =>
  card(
    'Order of business',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${AGENDA.map((a) => `<tr><td style="padding:8px 0;border-bottom:1px solid ${C.rule};font-family:${mono};font-size:12px;color:${C.muted};white-space:nowrap;padding-right:14px;vertical-align:top">${a.time}</td><td style="padding:8px 0;border-bottom:1px solid ${C.rule};font-size:13px;color:${C.ivory}">${esc(a.title)}</td></tr>`).join('')}
</table>`,
  );

function passCard(r: Registration, m: Delegate, cid: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.panelHi};border:1px solid ${C.brass};margin:0 0 20px">
<tr><td style="height:3px;line-height:3px;font-size:1px;background:${C.brass}">&nbsp;</td></tr>
<tr><td style="padding:16px 22px 12px;border-bottom:1px solid ${C.rule}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle">${label('Delegate pass')}</td>
    <td align="right" style="vertical-align:middle"><img src="${SITE_URL}/brand/festora-wordmark-brass.png" width="78" height="14" alt="Festora" style="display:inline-block;border:0"></td>
  </tr></table>
</td></tr>
<tr><td align="center" style="padding:26px 22px 6px">
  <table role="presentation" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:14px"><tr><td style="padding:12px">
    <img src="cid:${cid}" width="208" height="208" alt="QR pass ${m.ticketId}" style="display:block;width:208px;height:208px;border:0">
  </td></tr></table>
  <div style="margin-top:14px;font-family:${mono};font-size:17px;letter-spacing:3px;color:${C.ivory}">${m.ticketId}</div>
  <div style="margin-top:4px;font-size:12px;color:${C.muted}">Show this code at the registration desk &middot; one scan per delegate</div>
</td></tr>
<tr><td style="padding:18px 22px 4px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed ${C.rule}"><tr><td style="padding-top:16px">
    <div style="font-family:${serif};font-size:22px;color:${C.ivory};margin:0 0 4px">${esc(m.name)}</div>
    <div style="font-size:13px;color:${C.muted};margin:0 0 8px">${esc(m.rollNo)} &middot; ${esc(m.department)}</div>
    <div style="font-size:13px;color:${C.brass}">${esc(r.teamName)} &middot; ${esc(partyName(r.party))}</div>
  </td></tr></table>
</td></tr>
<tr><td align="center" style="padding:18px 22px 24px">${button(ticketUrl(m.ticketId), 'Open pass online')}</td></tr>
</table>`;
}

async function qrAttachment(m: Delegate): Promise<Attachment> {
  const png = await brandedQrPng(ticketUrl(m.ticketId), 696);
  return { filename: `${m.ticketId}.png`, content: png.toString('base64'), content_id: `qr-${m.ticketId}` };
}

function receipt(r: Registration) {
  const row = (k: string, v: string, strong = false) =>
    `<tr><td style="padding:9px 0;border-bottom:1px solid ${C.rule};font-size:14px;color:${C.muted}">${k}</td><td align="right" style="padding:9px 0;border-bottom:1px solid ${C.rule};font-size:${strong ? 18 : 14}px;color:${C.ivory}">${v}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row(`Delegate passes &middot; ${r.teamSize} &times; ${inr(DELEGATE_FEE)}`, inr(r.amount.tickets))}
${row(`Platform fee &middot; ${r.teamSize} &times; ${inr(PLATFORM_FEE)}`, inr(r.amount.fees))}
${row('Total paid', inr(r.amount.total), true)}
${row('Payment ID', r.razorpayPaymentId ?? '&mdash;')}
${row('Registration', r.id)}
</table>`;
}

function roster(r: Registration, admin = false) {
  const rows = r.members
    .map(
      (m, i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid ${C.rule};font-size:13.5px;color:${C.ivory}">${esc(m.name)}${i === 0 ? ` <span style="font-family:${mono};font-size:10px;color:${C.brass}">LEADER</span>` : ''}<br><span style="font-size:12px;color:${C.muted}">${esc(m.rollNo)} &middot; ${esc(m.school)} &middot; ${esc(m.department)}${admin ? `<br>${esc(m.email)} &middot; ${esc(m.phone)}` : ''}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid ${C.rule};font-family:${mono};font-size:12px;color:${C.muted};vertical-align:top">${m.ticketId}</td></tr>`,
    )
    .join('');
  return card(`Delegation &middot; ${esc(r.teamName)} (${r.teamSize})`, `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`);
}

const INCLUDED = INCLUSIONS.map((i) => `<strong>${i.title}</strong> — ${i.detail}`);

const RULES = [
  'Report to the Auditorium, 7th Block by 09:00 AM with this QR pass and your university ID.',
  'Bench allocation (Treasury / Opposition / Ministries) is announced at the registration desk.',
  'Fees are non-refundable and passes are non-transferable. Each QR code is unique — keep it private.',
];

/** Leader: receipt + roster + their pass. Other delegates: their own pass. Admin: notification. */
export async function sendPaidEmails(r: Registration) {
  const [leader, ...rest] = r.members;
  const leaderQr = await qrAttachment(leader);
  await send(
    leader.email,
    `Seated — ${EVENT.fullName} · ${r.teamName}`,
    layout(
      'Registration confirmed',
      `${h1(`${esc(r.teamName)} takes its seats.`)}
${p(`Thank you, ${esc(leader.name)}. ${r.teamSize === 1 ? `You are registered for the ${esc(EVENT.fullName)}, representing the <strong>${esc(partyName(r.party))}</strong>. Your QR pass is below.` : `Your delegation of ${r.teamSize} is registered for the ${esc(EVENT.fullName)}, representing the <strong>${esc(partyName(r.party))}</strong>. Every delegate receives their own QR pass by email.`}`)}
${passCard(r, leader, leaderQr.content_id!)}
${eventCard()}
${card('Receipt', receipt(r))}
${roster(r)}
${agendaCard()}
${notice('Included with your pass', INCLUDED)}
<div style="height:14px;line-height:14px">&nbsp;</div>
${notice('Before the sitting', RULES)}`,
      { text: 'Registration confirmed', tone: 'ok' },
      `${r.teamSize} seats confirmed for ${EVENT.dateShort} · your QR pass is inside`,
    ),
    [leaderQr],
  );

  for (const m of rest) {
    const qr = await qrAttachment(m);
    await send(
      m.email,
      `Your delegate pass — ${EVENT.fullName}`,
      layout(
        'Your delegate pass',
        `${h1(`You're in the House, ${esc(m.name.split(' ')[0])}.`)}
${p(`${esc(leader.name)} registered you with the delegation <strong>${esc(r.teamName)}</strong> (${esc(partyName(r.party))}) for the ${esc(EVENT.fullName)}. Here is your personal pass.`)}
${passCard(r, m, qr.content_id!)}
${eventCard()}
${agendaCard()}
${notice('Included with your pass', INCLUDED)}
<div style="height:14px;line-height:14px">&nbsp;</div>
${notice('Before the sitting', RULES)}`,
        { text: 'Pass issued', tone: 'ok' },
        `Your QR pass for ${EVENT.dateShort} · ${EVENT.venue}`,
      ),
      [qr],
    );
  }

  const admin = optionalEnv('ADMIN_NOTIFY_EMAIL');
  if (admin) {
    await send(
      admin.split(',').map((s) => s.trim()).filter(Boolean),
      `New delegation · ${r.teamName} · ${partyName(r.party)} · ${r.teamSize} seats`,
      layout(
        'New registration',
        `${h1(esc(r.teamName))}
${p(`${esc(partyName(r.party))} &middot; ${r.teamSize} delegates`)}
${card('Receipt', receipt(r))}
${roster(r, true)}
<div>${button(`${SITE_URL}/admin`, 'Open admin')}</div>`,
        { text: 'New paid registration', tone: 'neutral' },
      ),
    );
  }
}

export async function sendFailedEmail(r: Registration) {
  const leader = r.members[0];
  if (!leader) return;
  await send(
    leader.email,
    `Payment not completed — ${EVENT.fullName}`,
    layout(
      'Payment not completed',
      `${h1('Your seats are not confirmed yet.')}
${p(`Hi ${esc(leader.name)}, the payment for <strong>${esc(r.teamName)}</strong> did not go through${r.failureReason ? ` (${esc(r.failureReason)})` : ''}. No passes were issued.`)}
${notice('What happens next', [
  'If money was debited, your bank normally reverses it automatically within 5–7 working days.',
  `Registration ID: ${r.id} — reply to this email with it if a refund is delayed.`,
  'Seats are limited to 250 delegates; register again soon to secure yours.',
])}
<div style="margin-top:20px">${button(`${SITE_URL}/register`, 'Try again')}</div>`,
      { text: 'Payment not completed', tone: 'notice' },
      'No passes were issued. If money was debited, it is reversed automatically.',
    ),
  );
}
