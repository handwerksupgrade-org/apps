import { z } from 'zod';
import { createEndpoint, VorschlgeFrNeuesWerkzeugSubmissions } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Update an existing submission',
  inputSchema: z.object({
    id: z.string(),
    nameDesWerkzeugs: z.string().min(1),
    unterkategorie: z.string().optional(),
    vorgeschlagenVon: z.string().min(1),
    bestelllinkHandler: z.string(),
    preisMitMwSt: z.number(),
    prioritat: z.string().optional(),
    begrundung: z.string(),
    datum: z.string().optional(),
  }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    const { id, ...record } = input;
    await VorschlgeFrNeuesWerkzeugSubmissions.update({ id, record });
    return { success: true };
  },
});
