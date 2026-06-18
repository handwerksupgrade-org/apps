import { z } from 'zod';
import { createEndpoint, BudgetTransaktionen, VorschlgeFrNeuesWerkzeugSubmissions, ZiteError } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Add a budget transaction (admin only)',
  inputSchema: z.object({
    pin: z.string(),
    beschreibung: z.string(),
    betrag: z.number(),
    typ: z.enum(['Einzahlung', 'Ausgabe', 'Bonus']),
    submissionId: z.string().optional(),
    setStatus: z.enum(['Wird umgesetzt', 'Umgesetzt']).optional(),
  }),
  outputSchema: z.object({ success: z.boolean(), newBalance: z.number() }),
  execute: async ({ input }) => {
    if (input.pin !== process.env.ZITE_ADMIN_PIN) {
      throw new ZiteError({ code: 'UNAUTHORIZED', message: 'Ungültige Admin-PIN' });
    }

    // Only create transaction if betrag > 0
    if (input.betrag > 0) {
      await BudgetTransaktionen.create({
        record: {
          beschreibung: input.beschreibung,
          betrag: input.betrag,
          typ: input.typ,
          anschaffung: input.submissionId || undefined,
        },
      });
    }

    // Update submission status if specified
    if (input.submissionId && input.setStatus) {
      await VorschlgeFrNeuesWerkzeugSubmissions.update({
        id: input.submissionId,
        record: { umgesetzt: input.setStatus as any },
      });
    }

    // Calculate new balance
    const { records } = await BudgetTransaktionen.findAll({ limit: 2000 });
    let balance = 0;
    for (const t of records) {
      const betrag = t.betrag ?? 0;
      if (t.typ === 'Ausgabe') {
        balance -= betrag;
      } else {
        balance += betrag;
      }
    }

    return { success: true, newBalance: balance };
  },
});
