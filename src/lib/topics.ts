/** The 21 interest areas, v1 approved 16 Dec 2026 (Drive doc `05 Interest areas`). Slugs never change. */
export type Topic = { slug: string; label: string; help: string };

export const TOPICS: Topic[] = [
	{
		slug: 'dane-rozpocet',
		label: 'Daně a státní rozpočet',
		help: 'Daně, DPH, státní rozpočet, schodek a dluh.'
	},
	{
		slug: 'podnikani',
		label: 'Podnikání a ekonomika',
		help: 'Živnostníci, firmy, byrokracie, banky, spotřebitelé, obchod.'
	},
	{
		slug: 'prace',
		label: 'Práce a mzdy',
		help: 'Zákoník práce, minimální mzda, nezaměstnanost, platy ve veřejné sféře.'
	},
	{
		slug: 'duchody',
		label: 'Důchody',
		help: 'Důchodový věk, valorizace, předčasné důchody, spoření na stáří.'
	},
	{ slug: 'rodina', label: 'Rodina a děti', help: 'Rodičovská, školky, výživné, ochrana dětí.' },
	{
		slug: 'socialni',
		label: 'Sociální dávky a péče',
		help: 'Dávky, příspěvek na péči, lidé se zdravotním postižením, exekuce a oddlužení.'
	},
	{
		slug: 'bydleni',
		label: 'Bydlení a stavební řízení',
		help: 'Stavební zákon, nájmy, dostupné bydlení, územní plánování.'
	},
	{
		slug: 'zdravotnictvi',
		label: 'Zdravotnictví',
		help: 'Zdravotní pojištění, nemocnice, léky, duševní zdraví, alkohol, tabák, drogy a hazard.'
	},
	{
		slug: 'skolstvi',
		label: 'Školství a věda',
		help: 'Školy, přijímačky a maturity, vysoké školy, učitelé, výzkum.'
	},
	{
		slug: 'energie',
		label: 'Energie',
		help: 'Ceny energií, jádro, obnovitelné zdroje, uhlí, plyn.'
	},
	{
		slug: 'prostredi',
		label: 'Životní prostředí a klima',
		help: 'Klimatická politika, voda a sucho, lesy, odpady, ochrana přírody.'
	},
	{
		slug: 'zemedelstvi',
		label: 'Zemědělství a potraviny',
		help: 'Zemědělské dotace, kvalita potravin, myslivost, rybářství.'
	},
	{
		slug: 'zvirata',
		label: 'Ochrana zvířat',
		help: 'Týrání zvířat, chov zvířat, domácí mazlíčci, pokusy na zvířatech.'
	},
	{
		slug: 'doprava',
		label: 'Doprava',
		help: 'Silnice a dálnice, železnice, veřejná doprava, pravidla pro řidiče.'
	},
	{
		slug: 'trestni',
		label: 'Trestní právo, policie a soudy',
		help: 'Tresty, sexuální a domácí násilí, policie, soudy, zbraně.'
	},
	{
		slug: 'obrana',
		label: 'Obrana a armáda',
		help: 'Výdaje na obranu, NATO, záložníci, zbrojní zakázky, mise.'
	},
	{
		slug: 'zahranici',
		label: 'Zahraniční politika a EU',
		help: 'Evropská unie, Ukrajina, mezinárodní smlouvy, humanitární pomoc.'
	},
	{
		slug: 'migrace',
		label: 'Migrace a cizinci',
		help: 'Azyl, pracovní migrace, pobyt cizinců, občanství, hranice.'
	},
	{
		slug: 'prava',
		label: 'Občanská práva a soukromí',
		help: 'Svoboda projevu, soukromí a osobní údaje, rovné zacházení, manželství a partnerství.'
	},
	{
		slug: 'media-kultura',
		label: 'Média, kultura a sport',
		help: 'ČT a ČRo, poplatky, vlastnictví médií, kultura, památky, sport.'
	},
	{
		slug: 'stat',
		label: 'Stát, úřady a digitalizace',
		help: 'Ústava a volby, úředníci, korupce a střet zájmů, kraje a obce, digitalizace, kyberbezpečnost.'
	}
];

export const TOPIC_SLUGS = new Set(TOPICS.map((t) => t.slug));
export const topicLabel = (slug: string) => TOPICS.find((t) => t.slug === slug)?.label ?? slug;
