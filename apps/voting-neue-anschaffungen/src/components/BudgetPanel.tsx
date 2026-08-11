import { useState, useEffect, useCallback } from 'react';
import { getBudget, addBudgetTransaction, GetBudgetOutputType } from 'zitejs/api';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Wallet, Plus, TrendingUp, TrendingDown, Star, History, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

type Transaction = GetBudgetOutputType['transactions'][0];

export default function BudgetPanel({ adminPin, onLogout, onBudgetChange }: {
  adminPin: string;
  onLogout: () => void;
  onBudgetChange: (balance: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [beschreibung, setBeschreibung] = useState('');
  const [betrag, setBetrag] = useState('');
  const [typ, setTyp] = useState<'Einzahlung' | 'Bonus'>('Einzahlung');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const data = await getBudget({});
    setBalance(data.balance);
    setTransactions(data.transactions);
    onBudgetChange(data.balance);
  }, [onBudgetChange]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!beschreibung || !betrag) return;
    setSubmitting(true);
    try {
      const result = await addBudgetTransaction({
        pin: adminPin,
        beschreibung,
        betrag: parseFloat(betrag),
        typ,
      });
      setBalance(result.newBalance);
      onBudgetChange(result.newBalance);
      toast.success(`${typ === 'Bonus' ? 'Bonus' : 'Einzahlung'} hinzugefügt`);
      setBeschreibung('');
      setBetrag('');
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler');
    }
    setSubmitting(false);
  };

  const presetMonthly = () => {
    setBeschreibung('Monatliches Budget');
    setBetrag('300');
    setTyp('Einzahlung');
  };

  const presetBonus = () => {
    setBeschreibung('Kunden-Bewertung Bonus');
    setBetrag('200');
    setTyp('Bonus');
  };

  const typIcon = (t: string) => {
    if (t === 'Ausgabe') return <TrendingDown className="h-3.5 w-3.5 text-destructive" />;
    if (t === 'Bonus') return <Star className="h-3.5 w-3.5 text-yellow-500" />;
    return <TrendingUp className="h-3.5 w-3.5 text-primary" />;
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-1.5">
        <Wallet className="h-4 w-4" />
        Budget
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" /> Budget-Verwaltung
            </DialogTitle>
            <DialogDescription>Verwalte das Anschaffungs-Budget.</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center">
            <p className="text-sm text-muted-foreground">Aktueller Kontostand</p>
            <p className="text-3xl font-bold text-primary">{balance.toFixed(2).replace('.', ',')} €</p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">Schnellaktionen</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={presetMonthly} className="flex-1 gap-1.5">
                <Plus className="h-3.5 w-3.5" /> +300 € Monat
              </Button>
              <Button variant="outline" size="sm" onClick={presetBonus} className="flex-1 gap-1.5">
                <Star className="h-3.5 w-3.5" /> +200 € Bonus
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <p className="text-sm font-medium">Manuelle Buchung</p>
            <Input placeholder="Beschreibung" value={beschreibung} onChange={e => setBeschreibung(e.target.value)} />
            <div className="flex gap-2">
              <Input type="number" placeholder="Betrag (€)" value={betrag} onChange={e => setBetrag(e.target.value)} className="flex-1" />
              <Select value={typ} onValueChange={v => setTyp(v as any)}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Einzahlung">Einzahlung</SelectItem>
                  <SelectItem value="Bonus">Bonus</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} disabled={!beschreibung || !betrag || submitting} className="w-full">
              {submitting ? 'Wird gebucht…' : 'Buchen'}
            </Button>
          </div>

          {transactions.length > 0 && (
            <div className="border-t border-border pt-3 space-y-2">
              <p className="text-sm font-medium flex items-center gap-1.5"><History className="h-3.5 w-3.5" /> Letzte Transaktionen</p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {transactions.map(t => (
                  <div key={t.id} className="flex items-center justify-between text-sm py-1.5 px-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2 min-w-0">
                      {typIcon(t.typ)}
                      <span className="truncate">{t.beschreibung}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={t.typ === 'Ausgabe' ? 'text-destructive font-medium' : 'text-primary font-medium'}>
                        {t.typ === 'Ausgabe' ? '-' : '+'}{t.betrag.toFixed(2).replace('.', ',')} €
                      </span>
                      {t.datum && (
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(t.datum), 'dd.MM.', { locale: de })}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button variant="ghost" size="sm" onClick={onLogout} className="w-full text-muted-foreground gap-1.5">
            <LogOut className="h-3.5 w-3.5" /> Admin abmelden
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
