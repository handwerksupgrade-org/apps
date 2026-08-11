import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

export default createEndpoint({
  description: 'Reset votes — all or for a specific submission',
  inputSchema: z.object({
    submissionId: z.string().optional(),
  }),
  outputSchema: z.object({ deleted: z.number() }),
  execute: async ({ input }) => {
    const filters = input.submissionId ? { submission: input.submissionId } : {};
    const { records } = await zite.votes.findAll({ filters, limit: 2000 });

    for (const vote of records) {
      await zite.votes.delete({ id: vote.id });
    }

    return { deleted: records.length };
  },
});
