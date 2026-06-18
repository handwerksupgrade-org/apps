import { z } from 'zod';
import { createEndpoint, VorschlgeFrNeuesWerkzeugSubmissions, Votes } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Delete a submission and its votes',
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    // Delete associated votes first
    const { records: votes } = await Votes.findAll({ filters: { submission: input.id }, limit: 2000 });
    for (const vote of votes) {
      await Votes.delete({ id: vote.id });
    }
    await VorschlgeFrNeuesWerkzeugSubmissions.delete({ id: input.id });
    return { success: true };
  },
});
