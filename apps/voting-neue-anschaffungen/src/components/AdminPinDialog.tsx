import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { Lock } from 'lucide-react';
import { verifyAdmin } from 'zitejs/api';

export default function AdminPinDialog({ open, onClose, onVerified }: {
  open: boolean;
  onClose: () => void;
  onVerified: (pin: string) => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await verifyAdmin({ pin });
      if (result.valid) {
        onVerified(pin);
        setPin('');
      } else {
        setError('Ungültige PIN');
      }
    } catch {
      setError('Fehler bei der Überprüfung');
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); setPin(''); setError(''); } }}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4" /> Admin-Zugang
          </DialogTitle>
          <DialogDescription>Gib deine Admin-PIN ein, um das Budget zu verwalten.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Input
            type="password"
            placeholder="Admin-PIN"
            value={pin}
            onChange={e => setPin(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={handleSubmit} disabled={!pin || loading} className="w-full">
            {loading ? 'Prüfe…' : 'Anmelden'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
