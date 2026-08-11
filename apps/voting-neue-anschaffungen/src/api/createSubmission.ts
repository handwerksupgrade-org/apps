import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

export default createEndpoint({
  description: 'Create a new submission',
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
    return { id: record.id };
  },
});
