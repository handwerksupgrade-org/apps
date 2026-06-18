import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { createSubmission } from 'zite-endpoints-sdk';

const kategorien = ['Staubsauger', 'Säge', 'Hobel', 'Akkuschrauber', 'Zubehör', 'Sonstiges'];
const prioritaeten = ['Hoch', 'Mittel', 'Niedrig'];

export default function NewSubmissionDialog({ open, onClose, onCreated }: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [von, setVon] = useState('');
  const [kategorie, setKategorie] = useState('');
  const [prioritaet, setPrioritaet] = useState('');
  const [preis, setPreis] = useState('');
  const [link, setLink] = useState('');
  const [begruendung, setBegruendung] = useState('');

  const reset = () => {
    setName(''); setVon(''); setKategorie(''); setPrioritaet('');
    setPreis(''); setLink(''); setBegruendung('');
  };

  const handleSubmit = async () => {
    if (!name.trim() || !von.trim()) return;
    setSubmitting(true);
    try {
      await createSubmission({
        nameDesWerkzeugs: name.trim(),
        vorgeschlagenVon: von.trim(),
        unterkategorie: kategorie || undefined,
        prioritat: prioritaet || undefined,
        preisMitMwSt: preis ? parseFloat(preis.replace(',', '.')) : undefined,
        bestelllinkHandler: link.trim() || undefined,
        begrundung: begruendung.trim() || undefined,
      });
      toast.success('Anschaffungswunsch eingereicht!');
      reset();
      onClose();
      onCreated();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler beim Erstellen');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neuer Anschaffungswunsch</DialogTitle>
          <DialogDescription>Schlage ein neues Werkzeug oder Zubehör zur Anschaffung vor.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <FormField label="Name des Werkzeugs *" id="f-name">
            <Input id="f-name" value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Makita Akkuschrauber DDF487" autoFocus />
          </FormField>
          <FormField label="Vorgeschlagen von *" id="f-von">
            <Input id="f-von" value={von} onChange={e => setVon(e.target.value)} placeholder="Dein Name" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Unterkategorie" id="f-kat">
              <Select value={kategorie} onValueChange={setKategorie}>
                <SelectTrigger id="f-kat"><SelectValue placeholder="Wählen..." /></SelectTrigger>
                <SelectContent>
                  {kategorien.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Priorität" id="f-prio">
              <Select value={prioritaet} onValueChange={setPrioritaet}>
                <SelectTrigger id="f-prio"><SelectValue placeholder="Wählen..." /></SelectTrigger>
                <SelectContent>
                  {prioritaeten.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Preis mit MwSt. (€) *" id="f-preis">
              <Input id="f-preis" value={preis} onChange={e => setPreis(e.target.value)} placeholder="z.B. 149,99" inputMode="decimal" />
            </FormField>
            <FormField label="Bestelllink / Händler *" id="f-link">
              <Input id="f-link" value={link} onChange={e => setLink(e.target.value)} placeholder="URL oder Händlername" />
            </FormField>
          </div>
          <FormField label="Begründung *" id="f-grund">
            <Textarea id="f-grund" value={begruendung} onChange={e => setBegruendung(e.target.value)} placeholder="Warum wird dieses Werkzeug benötigt?" rows={3} />
          </FormField>
          <Button onClick={handleSubmit} disabled={!name.trim() || !von.trim() || submitting} className="w-full">
            {submitting ? 'Wird eingereicht...' : 'Anschaffungswunsch einreichen'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FormField({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
