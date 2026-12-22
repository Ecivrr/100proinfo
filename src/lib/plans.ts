export type Plan = 'zdarma' | 'stovka';

export const PLANS: Record<Plan, { label: string; price: string; summary: string }> = {
	zdarma: {
		label: 'Zdarma',
		price: '0 Kč',
		summary: '1 téma, jednou měsíčně. Klíčová hlasování vidíte, výsledky jsou v předplatném.'
	},
	stovka: {
		label: 'Stovka',
		price: '100 Kč / měsíc',
		summary:
			'Všech 21 témat, strany, které si vyberete, ověření slibů, co se chystá a upozornění na velká hlasování.'
	}
};
