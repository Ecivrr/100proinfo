import { RESEND_API_KEY } from '$app/env/private';
import { PLANS, type Plan } from '#lib/plans.ts';

const FROM = '100 pro info <info@100proinfo.cz>';

export type Email = { to: string; subject: string; html: string; text: string };

/** Send one e-mail through the Resend HTTP API. Throws on failure. */
export async function sendEmail({ to, subject, html, text }: Email): Promise<void> {
	if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
	const res = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${RESEND_API_KEY}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ from: FROM, to: [to], subject, html, text })
	});
	if (!res.ok) {
		throw new Error(`Resend error ${res.status}: ${await res.text()}`);
	}
}

const esc = (s: string) =>
	s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

const ANTON = "Anton, Impact, 'Arial Narrow', Arial, sans-serif";
const SANS = "'IBM Plex Sans', Arial, Helvetica, sans-serif";
const MONO = "'IBM Plex Mono', 'Courier New', monospace";

const LABEL = `font-family:${MONO};font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#5A5852;`;
const BODY = `font-family:${SANS};font-size:16px;line-height:1.55;color:#111;`;

export type ConfirmationEmailInput = {
	confirmUrl: string;
	unsubscribeUrl: string;
	plan: Plan;
	topicLabels: string[];
	partyLabels: string[];
	testPaid: boolean;
};

/** The double opt-in e-mail (Czech). */
export function confirmationEmail({
	confirmUrl,
	unsubscribeUrl,
	plan,
	topicLabels,
	partyLabels,
	testPaid
}: ConfirmationEmailInput): { subject: string; html: string; text: string } {
	const subject = 'Potvrďte odběr 100 pro info';
	const intro =
		'Děkujeme za přihlášení k 100 pro info. Abychom vám mohli posílat přehledy, potvrďte prosím, že tato e-mailová adresa patří vám.';
	const planLabel = `${PLANS[plan].label} (${PLANS[plan].price})`;
	const showPayment = plan === 'stovka' && testPaid;
	const paymentText = 'zaplaceno (nic se neplatilo, jde o ukázku)';
	const disclaimer = 'Nejsme politická strana a s žádnou nespolupracujeme.';
	const company = '100 pro info · 100proinfo.cz · Simat Trade s.r.o., IČO 09248731';

	const summary: [string, string][] = [
		['Plán', planLabel],
		[topicLabels.length === 1 ? 'Téma' : 'Témata', topicLabels.join(', ')]
	];
	if (partyLabels.length > 0) summary.push(['Strany', partyLabels.join(', ')]);
	if (showPayment) summary.push(['Testovací platba', paymentText]);

	const summaryRows = summary
		.map(
			([label, value]) => `<tr>
<td style="${LABEL}padding:6px 12px 6px 0;vertical-align:top;white-space:nowrap;">${esc(label)}</td>
<td style="${BODY}padding:6px 0;vertical-align:top;">${esc(value)}</td>
</tr>`
		)
		.join('\n');

	const html = `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#E3E1DB;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E3E1DB;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;background:#FFFFFF;border:3px solid #111;">
<tr><td style="background:#111;padding:14px 20px;">
<span style="display:inline-block;background:#FF5B1F;color:#111;font-family:${ANTON};font-size:22px;line-height:1;padding:4px 8px;">100</span>
<span style="font-family:${MONO};font-size:14px;font-weight:700;letter-spacing:2px;color:#FFFFFF;padding-left:8px;">PRO INFO</span>
</td></tr>
<tr><td style="padding:28px 24px 8px;">
<div style="${LABEL}">Potvrzení odběru</div>
<h1 style="margin:8px 0 16px;font-family:${ANTON};font-size:34px;line-height:1.1;font-weight:400;text-transform:uppercase;color:#111;">Potvrďte odběr</h1>
<p style="${BODY}margin:0 0 24px;">${esc(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="background:#FF5B1F;"><a href="${esc(confirmUrl)}" style="display:inline-block;padding:12px 18px;font-family:${MONO};font-size:15px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#111;text-decoration:none;">Potvrdit odběr</a></td>
</tr></table>
<p style="${LABEL}margin:12px 0 0;">Odkaz platí 48 hodin.</p>
</td></tr>
<tr><td style="padding:24px 24px 8px;">
<div style="border-top:3px solid #111;padding-top:16px;">
<div style="${LABEL}margin-bottom:8px;">Vaše volba</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
${summaryRows}
</table>
</div>
</td></tr>
<tr><td style="padding:16px 24px 28px;">
<p style="${BODY}margin:0;font-size:14px;color:#5A5852;">Pokud jste se nepřihlašovali, e-mail ignorujte.</p>
</td></tr>
<tr><td style="background:#111;padding:20px 24px;font-family:${SANS};font-size:13px;line-height:1.55;color:#D2CFC8;">
<p style="margin:0 0 8px;">${esc(disclaimer)}</p>
<p style="margin:0 0 8px;">${esc(company)}</p>
<p style="margin:0;"><a href="${esc(unsubscribeUrl)}" style="color:#D2CFC8;text-decoration:underline;">Odhlásit a smazat údaje</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

	const text = [
		'100 PRO INFO',
		'',
		intro,
		'',
		`Potvrdit odběr: ${confirmUrl}`,
		'Odkaz platí 48 hodin.',
		'',
		'Vaše volba:',
		...summary.map(([label, value]) => `- ${label}: ${value}`),
		'',
		'Pokud jste se nepřihlašovali, e-mail ignorujte.',
		'',
		'--',
		disclaimer,
		company,
		`Odhlásit a smazat údaje: ${unsubscribeUrl}`
	].join('\n');

	return { subject, html, text };
}
