import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';
import { Email } from 'zitejs/email';

export default createEndpoint({
  description: 'Create a new submission and notify via email',
  inputSchema: z.object({
    nameDesWerkzeugs: z.string().min(1),
    unterkategorie: z.string().optional(),
    vorgeschlagenVon: z.string().min(1),
    bestelllinkHandler: z.string(),
    preisMitMwSt: z.number(),
    prioritat: z.string().optional(),
    begrundung: z.string(),
  }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input }) => {
    const record = await zite.vorschlgeFrNeuesWerkzeugSubmissions.create({ record: input });

    const preis = input.preisMitMwSt > 0
      ? `${input.preisMitMwSt.toFixed(2).replace('.', ',')} €`
      : 'nicht angegeben';

    try {
      await Email.send({
        to: 'info@konzept-tischlerei.de',
        subject: `Neuer Anschaffungswunsch: ${input.nameDesWerkzeugs}`,
        body: [
          {
            type: 'text',
            content: `**Neuer Anschaffungswunsch eingereicht**\n\n**Name:** ${input.nameDesWerkzeugs}\n**Vorgeschlagen von:** ${input.vorgeschlagenVon}\n**Preis (brutto):** ${preis}\n**Priorität:** ${input.prioritat || '–'}\n\n**Begründung:**\n${input.begrundung || '–'}${input.bestelllinkHandler ? `\n\n**Link/Händler:** ${input.bestelllinkHandler}` : ''}`,
          },
          {
            type: 'button',
            label: 'Zur Übersicht',
            href: process.env.ZITE_APP_URL,
          },
        ],
      });
    } catch {
      // Email failure shouldn't block submission creation
    }

    return { id: record.id };
  },
});
