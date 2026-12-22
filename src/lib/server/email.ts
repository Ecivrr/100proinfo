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

// E-mail clients: system fonts only, no images, tables for layout, all styles inline.
// Colours are the Gruvbox values from tokens.css (CSS variables don't work in e-mail).
const FONT = 'font-family:Arial,Helvetica,sans-serif;';
const TEXT = `${FONT}font-size:16px;line-height:1.55;color:#3c3836;`;
const SMALL = `${FONT}font-size:14px;line-height:1.55;color:#665c54;`;
const ACC = '#af3a03';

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
		[topicLabels.length === 1 ? 'Téma' : 'Témata', topicLabels.join('; ')]
	];
	if (partyLabels.length > 0) summary.push(['Strany', partyLabels.join(', ')]);
	if (showPayment) summary.push(['Testovací platba', paymentText]);

	const summaryRows = summary
		.map(([label, value]) => `<strong>${esc(label)}:</strong> ${esc(value)}`)
		.join('<br>\n');

	// The button's size comes from borders, because Outlook ignores padding on links.
	const html = `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f2e5bc;">
<div style="display:none;max-height:0;overflow:hidden;">Stačí jedno kliknutí. Odkaz platí 48 hodin.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2e5bc">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fbf1c7" style="max-width:560px;background-color:#fbf1c7;border-radius:20px;">
<tr><td align="left" style="padding:32px 28px;">
<p style="margin:0 0 24px;font-family:'Courier New',Courier,monospace;font-size:20px;line-height:1.3;color:${ACC};">100 pro info</p>
<h1 style="margin:0 0 12px;${FONT}font-size:26px;line-height:1.3;font-weight:normal;color:#282828;">Potvrďte odběr</h1>
<p style="margin:0 0 24px;${TEXT}">${esc(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr><td bgcolor="${ACC}" style="border-radius:24px;">
<a href="${esc(confirmUrl)}" target="_blank" style="display:inline-block;${FONT}font-size:16px;line-height:20px;color:#fbf1c7;text-decoration:none;background-color:${ACC};border-style:solid;border-color:${ACC};border-width:14px 28px;border-radius:24px;">Potvrdit odběr</a>
</td></tr>
</table>
<p style="margin:16px 0 28px;${SMALL}">Odkaz platí 48 hodin. Nefunguje tlačítko? Otevřete tento odkaz:<br>
<a href="${esc(confirmUrl)}" target="_blank" style="color:#076678;word-break:break-all;">${esc(confirmUrl)}</a></p>
<p style="margin:0 0 28px;${TEXT}">${summaryRows}</p>
<p style="margin:0 0 12px;${SMALL}">Pokud jste se nepřihlašovali, e-mail ignorujte.</p>
<p style="margin:0;${SMALL}">${esc(disclaimer)}<br>
${esc(company)}<br>
<a href="${esc(unsubscribeUrl)}" target="_blank" style="color:#665c54;">Odhlásit a smazat údaje</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

	const text = [
		'100 pro info',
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
