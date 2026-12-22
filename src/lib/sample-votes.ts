/**
 * Real October 2026 votes from the approved showcase email (09a/09c v2), used for the preview only.
 * Rule D: no vote counts are typed by hand here, the preview links to the official psp.cz record instead.
 */
export type SampleVote = {
	topic: string; // topic slug
	key: boolean; // "Klíčová hlasování" (shown to everyone, result locked on Zdarma)
	title: string;
	date: string;
	session: number;
	number: number;
	pspUrl: string;
	summary: string;
};

export const SAMPLE_VOTES: SampleVote[] = [
	{
		topic: 'media-kultura',
		key: false,
		title: 'Zrušení poplatků za ČT a ČRo: návrh zákon zamítnout v 1. čtení',
		date: '24. 10. 2026',
		session: 34,
		number: 287,
		pspUrl: 'https://www.psp.cz/sqw/hlasy.sqw?g=88876',
		summary:
			'Vláda chce zrušit poplatky za televizi a rozhlas a ČT i ČRo platit ze státního rozpočtu (sněmovní tisk 231). Opozice navrhla zákon hned v prvním čtení zamítnout.'
	},
	{
		topic: 'dane-rozpocet',
		key: true,
		title: 'Rozpočet na rok 2027: první čtení',
		date: '22. 10. 2026',
		session: 34,
		number: 237,
		pspUrl: 'https://www.psp.cz/sqw/hlasy.sqw?g=88826',
		summary:
			'Sněmovna hlasovala o základních údajích státního rozpočtu na příští rok (příjmy, výdaje a schodek), sněmovní tisk 324.'
	},
	{
		topic: 'stat',
		key: true,
		title: 'Zákon o státních zaměstnancích a veto prezidenta',
		date: '14. 10. 2026',
		session: 35,
		number: 4,
		pspUrl: 'https://www.psp.cz/sqw/hlasy.sqw?g=88666',
		summary:
			'Prezident zákon o státních zaměstnancích vetoval. Sněmovna hlasovala o tom, jestli veto přehlasuje. Bylo k tomu potřeba aspoň 101 hlasů.'
	},
	{
		topic: 'stat',
		key: true,
		title: 'Hlasování o nedůvěře vládě',
		date: '1. 10. 2026',
		session: 33,
		number: 3,
		pspUrl: 'https://www.psp.cz/sqw/hlasy.sqw?g=88584',
		summary:
			'Opoziční kluby podaly návrh na vyslovení nedůvěry vládě. K jeho přijetí bylo potřeba aspoň 101 hlasů.'
	}
];
