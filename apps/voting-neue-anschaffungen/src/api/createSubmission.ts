import { z } from 'zod';
import { createEndpoint, VorschlgeFrNeuesWerkzeugSubmissions } from 'zite-integrations-backend-sdk';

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
    datum: z.string().optional(),
  }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input }) => {
    const record = await VorschlgeFrNeuesWerkzeugSubmissions.create({ record: input });
    return { id: record.id };
  },
});
