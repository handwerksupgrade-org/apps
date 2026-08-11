import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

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
  }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    const { id, ...record } = input;
    await zite.vorschlgeFrNeuesWerkzeugSubmissions.update({ id, record });
    return { success: true };
  },
});
