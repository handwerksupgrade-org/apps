import { z } from 'zod';
import { createEndpoint, Votes } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Reset votes — all or for a specific submission',
  inputSchema: z.object({
    submissionId: z.string().optional(),
  }),
  outputSchema: z.object({ deleted: z.number() }),
  execute: async ({ input }) => {
    const filters = input.submissionId ? { submission: input.submissionId } : {};
    const { records } = await Votes.findAll({ filters, limit: 2000 });

    for (const vote of records) {
      await Votes.delete({ id: vote.id });
    }

    return { deleted: records.length };
  },
});
