import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { createSubmission, updateSubmission } from 'zite-endpoints-sdk';
import type { GetSubmissionsOutputType } from 'zite-endpoints-sdk';

type Submission = GetSubmissionsOutputType['submissions'][0];

const kategorien = ['Staubsauger', 'Säge', 'Hobel', 'Akkuschrauber', 'Zubehör', 'Sonstiges'];
const prioritaeten = ['Hoch', 'Mittel', 'Niedrig'];

export default function NewSubmissionDialog({ open, onClose, onCreated, editItem }: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  editItem?: Submission | null;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [von, setVon] = useState('');
  const [kategorie, setKategorie] = useState('');
  const [prioritaet, setPrioritaet] = useState('');
  const [preis, setPreis] = useState('');
  const [link, setLink] = useState('');
  const [begruendung, setBegruendung] = useState('');
  const [datum, setDatum] = useState('');

  useEffect(() => {
    if (editItem) {
      setName(editItem.name);
      setVon(editItem.vorgeschlagenVon);
      setKategorie(editItem.kategorie);
      setPrioritaet(editItem.prioritaet);
      setPreis(editItem.preis != null ? editItem.preis.toFixed(2).replace('.', ',') : '');
      setLink(editItem.bestelllink);
      setBegruendung(editItem.begruendung);
      setDatum(editItem.datum || '');
    } else {
      setName(''); setVon(''); setKategorie(''); setPrioritaet('');
      setPreis(''); setLink(''); setBegruendung(''); setDatum('');
    }
  }, [editItem, open]);

  const handleSubmit = async () => {
    if (!name.trim() || !von.trim()) return;
    setSubmitting(true);
    try {
      const data = {
        nameDesWerkzeugs: name.trim(),
        vorgeschlagenVon: von.trim(),
        unterkategorie: kategorie || undefined,
        prioritat: prioritaet || undefined,
        preisMitMwSt: preis ? parseFloat(preis.replace(',', '.')) : 0,
        bestelllinkHandler: link.trim(),
        begrundung: begruendung.trim(),
        datum: datum || undefined,
      };
      if (editItem) {
        await updateSubmission({ id: editItem.id, ...data });
        toast.success('Anschaffungswunsch aktualisiert!');
      } else {
        await createSubmission(data);
        toast.success('Anschaffungswunsch eingereicht!');
      }
      onClose();
      onCreated();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler');
    } finally {
      setSubmitting(false);
    }
  };

  const isEdit = !!editItem;

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Anschaffungswunsch bearbeiten' : 'Neuer Anschaffungswunsch'}</DialogTitle>
          <DialogDescription>{isEdit ? 'Ändere die Details dieses Eintrags.' : 'Schlage ein neues Werkzeug oder Zubehör zur Anschaffung vor.'}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <FormField label="Name des Werkzeugs *" id="f-name">
            <Input id="f-name" value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Makita Akkuschrauber DDF487" autoFocus />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Vorgeschlagen von *" id="f-von">
              <Input id="f-von" value={von} onChange={e => setVon(e.target.value)} placeholder="Dein Name" />
            </FormField>
            <FormField label="Datum" id="f-datum">
              <Input id="f-datum" type="date" value={datum} onChange={e => setDatum(e.target.value)} />
            </FormField>
          </div>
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
            {submitting ? (isEdit ? 'Wird gespeichert...' : 'Wird eingereicht...') : (isEdit ? 'Änderungen speichern' : 'Anschaffungswunsch einreichen')}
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
