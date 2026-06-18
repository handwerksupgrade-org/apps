import { useState, useEffect, useCallback } from 'react';
import { getSubmissions, GetSubmissionsOutputType, resetVotes, deleteSubmission, addBudgetTransaction, getBudget } from 'zite-endpoints-sdk';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import SubmissionCard from './components/SubmissionCard';
import VoteDialog from './components/VoteDialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ShoppingCart, Search, Settings, RotateCcw, Plus, BicepsFlexed, Shield, Wallet } from 'lucide-react';
import NewSubmissionDialog from './components/NewSubmissionDialog';
import AdminPinDialog from './components/AdminPinDialog';
import BudgetPanel from './components/BudgetPanel';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

type Submission = GetSubmissionsOutputType['submissions'][0];

export default function App() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [kategorie, setKategorie] = useState('all');
  const [sortBy, setSortBy] = useState<'votes' | 'name' | 'preis'>('votes');
  const [voteTarget, setVoteTarget] = useState<Submission | null>(null);
  const [showResetAll, setShowResetAll] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editItem, setEditItem] = useState<Submission | null>(null);
  const [adminPin, setAdminPin] = useState<string | null>(null);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [budget, setBudget] = useState<number | null>(null);

  const isAdmin = !!adminPin;

  const load = useCallback(async () => {
    const data = await getSubmissions({});
    setSubmissions(data.submissions);
    setLoading(false);
  }, []);

  const loadBudget = useCallback(async () => {
    try {
      const data = await getBudget({});
      setBudget(data.balance);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    load();
    loadBudget();

    const handleFocus = () => { load(); loadBudget(); };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') { load(); loadBudget(); }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [load, loadBudget]);

  const handleResetAll = async () => {
    await resetVotes({});
    toast.success('Alle Stimmen wurden zurückgesetzt');
    setShowResetAll(false);
    load();
  };

  const handleResetItem = async (id: string, name: string) => {
    await resetVotes({ submissionId: id });
    toast.success(`Stimmen für "${name}" zurückgesetzt`);
    load();
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteSubmission({ id });
      toast.success(`"${name}" wurde gelöscht`);
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler beim Löschen');
    }
  };

  const handleEdit = (s: Submission) => {
    setEditItem(s);
    setShowNewForm(true);
  };

  const handleMarkStatus = async (id: string, name: string, preis: number, status: 'Wird umgesetzt' | 'Umgesetzt') => {
    if (!adminPin) return;
    try {
      if (status === 'Umgesetzt' && preis > 0) {
        const result = await addBudgetTransaction({
          pin: adminPin,
          beschreibung: `Anschaffung: ${name}`,
          betrag: preis,
          typ: 'Ausgabe',
          submissionId: id,
          setStatus: 'Umgesetzt',
        });
        setBudget(result.newBalance);
        toast.success(`"${name}" umgesetzt – ${preis.toFixed(2).replace('.', ',')} € abgebucht`);
      } else {
        await addBudgetTransaction({
          pin: adminPin,
          beschreibung: status === 'Wird umgesetzt' ? `Beschlossen: ${name}` : `Anschaffung: ${name}`,
          betrag: 0,
          typ: 'Ausgabe',
          submissionId: id,
          setStatus: status,
        });
        toast.success(`"${name}" als „${status}" markiert`);
      }
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Fehler');
    }
  };

  const kategorien = [...new Set(submissions.map(s => s.kategorie).filter(Boolean))];

  const filtered = submissions
    .filter(s => kategorie === 'all' || s.kategorie === kategorie)
    .filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.vorgeschlagenVon.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      // Sort by status: Offen first, then Wird umgesetzt, then Umgesetzt
      const statusOrder: Record<string, number> = { 'Offen': 0, 'Wird umgesetzt': 1, 'Umgesetzt': 2 };
      const aOrder = statusOrder[a.status] ?? 0;
      const bOrder = statusOrder[b.status] ?? 0;
      if (aOrder !== bOrder) return aOrder - bOrder;
      if (sortBy === 'votes') return b.voteCount - a.voteCount;
      if (sortBy === 'preis') return (a.preis ?? 0) - (b.preis ?? 0);
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <BicepsFlexed className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">Anschaffungswünsche</h1>
              {budget !== null && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                  <Wallet className="h-3.5 w-3.5" />
                  {budget.toFixed(2).replace('.', ',')} €
                </div>
              )}
            </div>
            <p className="text-sm text-muted-foreground">Stimme für deine Favoriten ab</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!loading && (
              <span className="text-sm text-muted-foreground hidden sm:block">{submissions.length} Einträge</span>
            )}
            <Button size="icon" onClick={() => { setEditItem(null); setShowNewForm(true); }} className="bg-green-600 hover:bg-green-700 text-white rounded-full h-9 w-9 shadow-sm">
              <Plus className="h-5 w-5" />
            </Button>
            {isAdmin ? (
              <BudgetPanel adminPin={adminPin} onLogout={() => setAdminPin(null)} onBudgetChange={setBudget} />
            ) : (
              <Button variant="ghost" size="icon" onClick={() => setShowPinDialog(true)} title="Admin-Zugang">
                <Shield className="h-4 w-4" />
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowResetAll(true)} className="text-destructive focus:text-destructive">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Alle Stimmen zurücksetzen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Suche nach Name oder Person..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={kategorie} onValueChange={setKategorie}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Kategorie" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Kategorien</SelectItem>
              {kategorien.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={v => setSortBy(v as any)}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="votes">Meiste Stimmen</SelectItem>
              <SelectItem value="name">Name A–Z</SelectItem>
              <SelectItem value="preis">Preis aufsteigend</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-56 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ShoppingCart className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Keine Einträge gefunden</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(s => (
              <SubmissionCard
                key={s.id}
                submission={s}
                onVote={() => setVoteTarget(s)}
                onResetVotes={handleResetItem}
                onEdit={() => handleEdit(s)}
                onDelete={handleDelete}
                isAdmin={isAdmin}
                onMarkStatus={handleMarkStatus}
              />
            ))}
          </div>
        )}
      </main>

      <VoteDialog submission={voteTarget} onClose={() => setVoteTarget(null)} onVoted={load} />
      <NewSubmissionDialog open={showNewForm} onClose={() => { setShowNewForm(false); setEditItem(null); }} onCreated={load} editItem={editItem} />
      <AdminPinDialog open={showPinDialog} onClose={() => setShowPinDialog(false)} onVerified={pin => { setAdminPin(pin); setShowPinDialog(false); toast.success('Admin-Modus aktiviert'); }} />

      <AlertDialog open={showResetAll} onOpenChange={setShowResetAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alle Stimmen zurücksetzen?</AlertDialogTitle>
            <AlertDialogDescription>Alle abgegebenen Stimmen für sämtliche Anschaffungswünsche werden unwiderruflich gelöscht.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Zurücksetzen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
