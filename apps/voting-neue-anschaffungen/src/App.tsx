import { useState, useEffect } from 'react';
import { getSubmissions, GetSubmissionsOutputType } from 'zite-endpoints-sdk';
import { Toaster } from '@/components/ui/sonner';
import SubmissionCard from './components/SubmissionCard';
import VoteDialog from './components/VoteDialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Wrench, Search } from 'lucide-react';

type Submission = GetSubmissionsOutputType['submissions'][0];

export default function App() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [kategorie, setKategorie] = useState('all');
  const [sortBy, setSortBy] = useState<'votes' | 'name' | 'preis'>('votes');
  const [voteTarget, setVoteTarget] = useState<Submission | null>(null);

  const load = async () => {
    const data = await getSubmissions({});
    setSubmissions(data.submissions);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const kategorien = [...new Set(submissions.map(s => s.kategorie).filter(Boolean))];

  const filtered = submissions
    .filter(s => kategorie === 'all' || s.kategorie === kategorie)
    .filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.vorgeschlagenVon.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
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
            <Wrench className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Werkzeug-Vorschläge</h1>
            <p className="text-sm text-muted-foreground">Stimme für deine Favoriten ab</p>
          </div>
          {!loading && (
            <span className="ml-auto text-sm text-muted-foreground">{submissions.length} Vorschläge</span>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suche nach Name oder Person..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={kategorie} onValueChange={setKategorie}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Kategorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle Kategorien</SelectItem>
              {kategorien.map(k => (
                <SelectItem key={k} value={k}>{k}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={v => setSortBy(v as any)}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="votes">Meiste Stimmen</SelectItem>
              <SelectItem value="name">Name A–Z</SelectItem>
              <SelectItem value="preis">Preis aufsteigend</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Wrench className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Keine Vorschläge gefunden</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(s => (
              <SubmissionCard key={s.id} submission={s} onVote={() => setVoteTarget(s)} />
            ))}
          </div>
        )}
      </main>

      <VoteDialog
        submission={voteTarget}
        onClose={() => setVoteTarget(null)}
        onVoted={load}
      />
    </div>
  );
}
