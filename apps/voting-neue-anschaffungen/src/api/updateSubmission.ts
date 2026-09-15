import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

export default createEndpoint({
  description: 'Update an existing submission, syncing linked budget transaction if price changed',
  inputSchema: z.object({
    id: z.string(),
    nameDesWerkzeugs: z.string().min(1),
    unterkategorie: z.string().optional(),
    vorgeschlagenVon: z.string().min(1),
    bestelllinkHandler: z.string(),
    preisMitMwSt: z.number(),
    prioritat: z.string().optional(),
    begrundung: z.string(),
  }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    const { id, ...record } = input;

    // Check if this submission has a budget transaction that needs updating
    const existing = await zite.vorschlgeFrNeuesWerkzeugSubmissions.findOne({ id });
    const oldPreis = existing?.preisMitMwSt ?? 0;
    const newPreis = input.preisMitMwSt;
    const hasStatusWithBudget = existing?.umgesetzt === 'Wird umgesetzt' || existing?.umgesetzt === 'Umgesetzt';

    await zite.vorschlgeFrNeuesWerkzeugSubmissions.update({ id, record });

    // If price changed and there's an active budget deduction, update the transaction
    if (hasStatusWithBudget && oldPreis !== newPreis) {
      const { records: transactions } = await zite.budgetTransaktionen.findAll({
        filters: { anschaffung: id, typ: 'Ausgabe' },
      });
      if (transactions.length > 0) {
        // Update the most recent Ausgabe transaction for this submission
        const sorted = transactions.sort((a, b) =>
          (b.erstelltAm || '').localeCompare(a.erstelltAm || '')
        );
        await zite.budgetTransaktionen.update({
          id: sorted[0].id,
          record: { betrag: newPreis },
        });
      }
    }

    return { success: true };
  },
});
