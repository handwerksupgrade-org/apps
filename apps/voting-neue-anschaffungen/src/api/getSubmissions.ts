import { z } from 'zod';
import { createEndpoint, VorschlgeFrNeuesWerkzeugSubmissions, Votes } from 'zite-integrations-backend-sdk';

export default createEndpoint({
  description: 'Get all submissions with vote counts',
  inputSchema: z.object({}),
  outputSchema: z.object({
    submissions: z.array(z.object({
      id: z.string(),
      name: z.string(),
      kategorie: z.string(),
      vorgeschlagenVon: z.string(),
      bestelllink: z.string(),
      preis: z.number().nullable(),
      prioritaet: z.string(),
      begruendung: z.string(),
      datum: z.string(),
      status: z.enum(['Offen', 'Wird umgesetzt', 'Umgesetzt']),
      voteCount: z.number(),
      voters: z.array(z.string()),
    })),
  }),
  execute: async () => {
    const { records: submissions } = await VorschlgeFrNeuesWerkzeugSubmissions.findAll({});
    const { records: allVotes } = await Votes.findAll({ limit: 2000 });

    const votesBySubmission = new Map<string, string[]>();
    for (const vote of allVotes) {
      const subId = Array.isArray(vote.submission) ? vote.submission[0] : vote.submission;
      if (subId) {
        const existing = votesBySubmission.get(subId) || [];
        existing.push(vote.voterName || 'Anonym');
        votesBySubmission.set(subId, existing);
      }
    }

    return {
      submissions: submissions.map(s => ({
        id: s.id,
        name: s.nameDesWerkzeugs || '',
        kategorie: s.unterkategorie || '',
        vorgeschlagenVon: s.vorgeschlagenVon || '',
        bestelllink: s.bestelllinkHandler || '',
        preis: s.preisMitMwSt ?? null,
        prioritaet: s.prioritat || '',
        begruendung: s.begrundung || '',
        datum: s.erstelltAm || '',
        status: (s.umgesetzt as any) || 'Offen',
        voteCount: (votesBySubmission.get(s.id) || []).length,
        voters: votesBySubmission.get(s.id) || [],
      })),
    };
  },
});
