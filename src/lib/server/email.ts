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

const DISCLAIMER = 'Nejsme politická strana a s žádnou nespolupracujeme.';
const COMPANY = '100 pro info · 100proinfo.cz · Simat Trade s.r.o., IČO 09248731';

type Summary = [label: string, value: string][];

const planLabel = (plan: Plan) => `${PLANS[plan].label} (${PLANS[plan].price})`;
const topicsRow = (labels: string[]): Summary[number] => [
	labels.length === 1 ? 'Téma' : 'Témata',
	labels.join('; ')
];
const summaryHtml = (summary: Summary) =>
	summary.map(([label, value]) => `<strong>${esc(label)}:</strong> ${esc(value)}`).join('<br>\n');
const summaryText = (summary: Summary) => summary.map(([label, value]) => `- ${label}: ${value}`);

/** The shared card around every e-mail. `body` is HTML, everything else is plain text. */
function layout(o: {
	subject: string;
	preheader: string;
	heading: string;
	body: string;
	unsubscribeUrl: string;
	unsubscribeLabel: string;
}): string {
	return `<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(o.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f2e5bc;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2e5bc">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fbf1c7" style="max-width:560px;background-color:#fbf1c7;border-radius:20px;">
<tr><td align="left" style="padding:32px 28px;">
<p style="margin:0 0 24px;font-family:'Courier New',Courier,monospace;font-size:20px;line-height:1.3;color:${ACC};">100 pro info</p>
<h1 style="margin:0 0 12px;${FONT}font-size:26px;line-height:1.3;font-weight:normal;color:#282828;">${esc(o.heading)}</h1>
${o.body}
<p style="margin:0;${SMALL}">${esc(DISCLAIMER)}<br>
${esc(COMPANY)}<br>
<a href="${esc(o.unsubscribeUrl)}" target="_blank" style="color:#665c54;">${esc(o.unsubscribeLabel)}</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** The double opt-in e-mail for Zdarma (Czech). */
export function confirmationEmail({
	confirmUrl,
	unsubscribeUrl,
	topicLabels
}: {
	confirmUrl: string;
	unsubscribeUrl: string;
	topicLabels: string[];
}): { subject: string; html: string; text: string } {
	const subject = 'Potvrďte odběr 100 pro info';
	const intro =
		'Děkujeme za přihlášení k 100 pro info. Abychom vám mohli posílat přehledy, potvrďte prosím, že tato e-mailová adresa patří vám.';
	const summary: Summary = [['Plán', planLabel('zdarma')], topicsRow(topicLabels)];
	const unsubscribeLabel = 'Odhlásit a smazat údaje';

	// The button's size comes from borders, because Outlook ignores padding on links.
	const html = layout({
		subject,
		preheader: 'Stačí jedno kliknutí. Odkaz platí 48 hodin.',
		heading: 'Potvrďte odběr',
		unsubscribeUrl,
		unsubscribeLabel,
		body: `<p style="margin:0 0 24px;${TEXT}">${esc(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr><td bgcolor="${ACC}" style="border-radius:24px;">
<a href="${esc(confirmUrl)}" target="_blank" style="display:inline-block;${FONT}font-size:16px;line-height:20px;color:#fbf1c7;text-decoration:none;background-color:${ACC};border-style:solid;border-color:${ACC};border-width:14px 28px;border-radius:24px;">Potvrdit odběr</a>
</td></tr>
</table>
<p style="margin:16px 0 28px;${SMALL}">Odkaz platí 48 hodin. Nefunguje tlačítko? Otevřete tento odkaz:<br>
<a href="${esc(confirmUrl)}" target="_blank" style="color:#076678;word-break:break-all;">${esc(confirmUrl)}</a></p>
<p style="margin:0 0 28px;${TEXT}">${summaryHtml(summary)}</p>
<p style="margin:0 0 12px;${SMALL}">Pokud jste se nepřihlašovali, e-mail ignorujte.</p>`
	});

	const text = [
		'100 pro info',
		'',
		intro,
		'',
		`Potvrdit odběr: ${confirmUrl}`,
		'Odkaz platí 48 hodin.',
		'',
		'Vaše volba:',
		...summaryText(summary),
		'',
		'Pokud jste se nepřihlašovali, e-mail ignorujte.',
		'',
		'--',
		DISCLAIMER,
		COMPANY,
		`${unsubscribeLabel}: ${unsubscribeUrl}`
	].join('\n');

	return { subject, html, text };
}

/** Order confirmation for a paid Stovka (Czech). The subscription is already active. */
export function orderEmail({
	unsubscribeUrl,
	termsUrl,
	topicLabels,
	partyLabels
}: {
	unsubscribeUrl: string;
	termsUrl: string;
	topicLabels: string[];
	partyLabels: string[];
}): { subject: string; html: string; text: string } {
	const subject = 'Předplatné Stovka je aktivní';
	const intro = 'Děkujeme za objednávku. Předplatné je aktivní a nic dalšího potvrzovat nemusíte.';
	const summary: Summary = [['Předplatné', planLabel('stovka')], topicsRow(topicLabels)];
	if (partyLabels.length > 0) summary.push(['Strany', partyLabels.join(', ')]);
	summary.push(['Platba', 'testovací, nic jsme nestrhli']); // mock until GoPay is connected
	const terms =
		'Předplatné se obnovuje každý měsíc, dokud ho nezrušíte. Zrušit ho můžete kdykoli odkazem níže. Do 14 dnů od objednání můžete odstoupit bez udání důvodu, celou částku vrátíme.';
	const notYou =
		'Neobjednali jste si nic? Někdo se nejspíš překlepl v adrese. Zrušte to odkazem níže.';
	const unsubscribeLabel = 'Zrušit předplatné a smazat údaje';

	const html = layout({
		subject,
		preheader: 'Nic dalšího potvrzovat nemusíte.',
		heading: 'Předplatné je aktivní',
		unsubscribeUrl,
		unsubscribeLabel,
		body: `<p style="margin:0 0 24px;${TEXT}">${esc(intro)}</p>
<p style="margin:0 0 24px;${TEXT}">${summaryHtml(summary)}</p>
<p style="margin:0 0 28px;${TEXT}">${esc(terms)} Vše najdete v <a href="${esc(termsUrl)}" target="_blank" style="color:#076678;">obchodních podmínkách</a>.</p>
<p style="margin:0 0 12px;${SMALL}">${esc(notYou)}</p>`
	});

	const text = [
		'100 pro info',
		'',
		intro,
		'',
		'Vaše objednávka:',
		...summaryText(summary),
		'',
		terms,
		`Obchodní podmínky: ${termsUrl}`,
		'',
		notYou,
		'',
		'--',
		DISCLAIMER,
		COMPANY,
		`${unsubscribeLabel}: ${unsubscribeUrl}`
	].join('\n');

	return { subject, html, text };
}
