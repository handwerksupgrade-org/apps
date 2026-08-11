import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint } from 'zitejs/backend';

export default createEndpoint({
  description: 'Delete a submission and its votes',
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    // Delete associated votes first
    const { records: votes } = await zite.votes.findAll({ filters: { submission: input.id }, limit: 2000 });
    for (const vote of votes) {
      await zite.votes.delete({ id: vote.id });
    }
    await zite.vorschlgeFrNeuesWerkzeugSubmissions.delete({ id: input.id });
    return { success: true };
  },
});
