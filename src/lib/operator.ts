/** Operator details shown on the site (GoPay requires them on every page). */
export const OPERATOR = {
	name: 'Simat Trade s.r.o.',
	ico: '09248731',
	address: 'U Domu služeb 2063/2a, 143 00 Praha 4',
	email: 'info@simat-trade.cz',
	phone: '+420777222640'
};

/** "+420777222640" → "+420 777 222 640" */
export const phoneDisplay = (phone: string) =>
	phone.replace(/^(\+\d{3})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4');
