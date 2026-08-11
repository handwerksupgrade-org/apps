import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { Label } from '@project/components/ui/label';
import { toast } from 'sonner';
import { vote } from 'zitejs/api';
import type { GetSubmissionsOutputType } from 'zitejs/api';

type Submission = GetSubmissionsOutputType['submissions'][0];

export default function VoteDialog({
  submission,
  onClose,
  onVoted,
}: {
  submission: Submission | null;
  onClose: () => void;
  onVoted: () => void;
}) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleVote = async () => {
    if (!submission || !name.trim()) return;
    setSubmitting(true);
    try {
      await vote({ submissionId: submission.id, voterName: name.trim() });
      toast.success(`Stimme für "${submission.name}" abgegeben!`);
      setName('');
      onClose();
      onVoted();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler beim Abstimmen');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={!!submission} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Abstimmen</DialogTitle>
          <DialogDescription>
            Stimme für <span className="font-medium text-foreground">{submission?.name}</span> ab
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="voter-name">Dein Name</Label>
            <Input
              id="voter-name"
              placeholder="z.B. Max Mustermann"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleVote()}
              autoFocus
            />
          </div>
          <Button onClick={handleVote} disabled={!name.trim() || submitting} className="w-full">
            {submitting ? 'Wird abgestimmt...' : 'Stimme abgeben'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
