import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

export default createEndpoint({
  description: 'Get current budget balance and recent transactions',
  inputSchema: z.object({}),
  outputSchema: z.object({
    balance: z.number(),
    transactions: z.array(z.object({
      id: z.string(),
      beschreibung: z.string(),
      betrag: z.number(),
      typ: z.string(),
      datum: z.string(),
    })),
  }),
  execute: async () => {
    const { records } = await zite.budgetTransaktionen.findAll({ limit: 2000 });

    let balance = 0;
    for (const t of records) {
      const betrag = t.betrag ?? 0;
      if (t.typ === 'Ausgabe') {
        balance -= betrag;
      } else {
        balance += betrag;
      }
    }

    const sorted = records.sort((a, b) => (b.erstelltAm || '').localeCompare(a.erstelltAm || ''));

    return {
      balance,
      transactions: sorted.slice(0, 20).map(t => ({
        id: t.id,
        beschreibung: t.beschreibung || '',
        betrag: t.betrag ?? 0,
        typ: t.typ || '',
        datum: t.erstelltAm || '',
      })),
    };
  },
});
