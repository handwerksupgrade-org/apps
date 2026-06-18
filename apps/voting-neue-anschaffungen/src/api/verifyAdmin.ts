import { z } from 'zod';
import { createEndpoint, ZiteError } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Verify admin PIN',
  inputSchema: z.object({ pin: z.string() }),
  outputSchema: z.object({ valid: z.boolean() }),
  execute: async ({ input }) => {
    return { valid: input.pin === process.env.ZITE_ADMIN_PIN };
  },
});
