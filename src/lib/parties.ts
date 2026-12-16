/** Parliamentary clubs a Stovka subscriber can follow (order as in the sample emails). */
export type Party = { slug: string; label: string };

export const PARTIES: Party[] = [
	{ slug: 'ano', label: 'ANO' },
	{ slug: 'spd', label: 'SPD' },
	{ slug: 'motoriste', label: 'Motoristé' },
	{ slug: 'ods', label: 'ODS' },
	{ slug: 'stan', label: 'STAN' },
	{ slug: 'pirati', label: 'Piráti' },
	{ slug: 'kdu-csl', label: 'KDU-ČSL' },
	{ slug: 'top09', label: 'TOP 09' }
];

export const PARTY_SLUGS = new Set(PARTIES.map((p) => p.slug));
