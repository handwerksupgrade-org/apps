import { z } from 'zod';
import { zite } from 'zitejs/db';
import { createEndpoint, ZiteError } from 'zitejs/backend';

export default createEndpoint({
  description: 'Vote for a submission',
  inputSchema: z.object({
    submissionId: z.string(),
    voterName: z.string().min(1),
  }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input }) => {
    // Check if this person already voted for this submission
    const { records: existing } = await zite.votes.findAll({
      filters: { voterName: input.voterName, submission: input.submissionId },
    });
    if (existing.length > 0) {
      throw new ZiteError({ code: 'CONFLICT', message: 'Du hast bereits für diesen Vorschlag abgestimmt.' });
    }

    await zite.votes.create({
      record: {
        voterName: input.voterName,
        submission: input.submissionId,
      },
    });
    return { success: true };
  },
});
