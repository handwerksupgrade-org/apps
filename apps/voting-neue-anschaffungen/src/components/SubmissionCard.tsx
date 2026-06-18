import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ExternalLink, Users, RotateCcw, Pencil, Trash2, CalendarDays, CheckCircle2, Clock, ShoppingCart } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import type { GetSubmissionsOutputType } from 'zite-endpoints-sdk';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

type Submission = GetSubmissionsOutputType['submissions'][0];

const priorityColor: Record<string, string> = {
  Hoch: 'bg-destructive/10 text-destructive',
  Mittel: 'bg-accent text-accent-foreground',
  Niedrig: 'bg-muted text-muted-foreground',
};

const statusConfig: Record<string, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  'Wird umgesetzt': { label: 'Wird umgesetzt', className: 'bg-orange-100 text-orange-700 border-orange-200', icon: Clock },
  'Umgesetzt': { label: 'Umgesetzt', className: 'bg-primary/10 text-primary border-primary/20', icon: CheckCircle2 },
};

export default function SubmissionCard({ submission: s, onVote, onResetVotes, onEdit, onDelete, isAdmin, onMarkStatus }: {
  submission: Submission;
  onVote: () => void;
  onResetVotes: (id: string, name: string) => void;
  onEdit: () => void;
  onDelete: (id: string, name: string) => void;
  isAdmin?: boolean;
  onMarkStatus?: (id: string, name: string, preis: number, status: 'Wird umgesetzt' | 'Umgesetzt') => void;
}) {
  const [showReset, setShowReset] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showApprove, setShowApprove] = useState(false);
  const [showComplete, setShowComplete] = useState(false);

  const formattedDate = s.datum ? format(parseISO(s.datum), 'dd.MM.yyyy', { locale: de }) : undefined;
  const sc = statusConfig[s.status];
  const isCompleted = s.status === 'Umgesetzt';
  const isApproved = s.status === 'Wird umgesetzt';

  return (
    <>
      <Card className={`group hover:shadow-md transition-shadow ${isCompleted ? 'ring-2 ring-primary/30 bg-primary/5' : isApproved ? 'ring-2 ring-orange-300/50 bg-orange-50/50' : ''}`}>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-foreground truncate">{s.name}</h3>
                {sc && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${sc.className}`}>
                    <sc.icon className="h-3 w-3" /> {sc.label}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">von {s.vorgeschlagenVon || '–'}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {isAdmin && s.status === 'Offen' && (
                <Button size="icon" variant="ghost" onClick={() => setShowApprove(true)} className="h-8 w-8 text-orange-600 hover:text-orange-700" title="Als beschlossen markieren">
                  <Clock className="h-3.5 w-3.5" />
                </Button>
              )}
              {isAdmin && s.status === 'Wird umgesetzt' && (
                <Button size="icon" variant="ghost" onClick={() => setShowComplete(true)} className="h-8 w-8 text-primary hover:text-primary" title="Als umgesetzt markieren">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button size="icon" variant="ghost" onClick={onEdit} className="h-8 w-8" title="Bearbeiten">
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => setShowDelete(true)} className="h-8 w-8 hover:text-destructive" title="Löschen">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              {!isCompleted && (
                <Button size="sm" variant="outline" onClick={onVote} className="gap-1.5">
                  <ThumbsUp className="h-3.5 w-3.5" /> Voten
                </Button>
              )}
            </div>
          </div>

          {s.begruendung && <p className="text-sm text-muted-foreground line-clamp-2">{s.begruendung}</p>}

          <div className="flex flex-wrap items-center gap-2">
            {s.kategorie && <Badge variant="secondary">{s.kategorie}</Badge>}
            {s.prioritaet && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${priorityColor[s.prioritaet] || 'bg-muted text-muted-foreground'}`}>
                {s.prioritaet}
              </span>
            )}
            {formattedDate && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="h-3 w-3" /> {formattedDate}
              </span>
            )}
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <ThumbsUp className="h-4 w-4" />
                {s.voteCount} {s.voteCount === 1 ? 'Stimme' : 'Stimmen'}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                {s.preis != null && <span>{s.preis.toFixed(2).replace('.', ',')} €</span>}
                {s.bestelllink && (
                  <a href={s.bestelllink} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {s.voteCount > 0 && (
                  <button onClick={() => setShowReset(true)} className="hover:text-destructive transition-colors" title="Stimmen zurücksetzen">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            {s.voters.length > 0 && (
              <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{s.voters.join(', ')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Approve = "Wird umgesetzt" */}
      <AlertDialog open={showApprove} onOpenChange={setShowApprove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anschaffung beschließen?</AlertDialogTitle>
            <AlertDialogDescription>
              „{s.name}" wird als „Wird umgesetzt" markiert. Das Budget wird noch nicht abgezogen – erst wenn du es später als „Umgesetzt" markierst.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => { onMarkStatus?.(s.id, s.name, 0, 'Wird umgesetzt'); setShowApprove(false); }}>
              Beschließen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Complete = "Umgesetzt" + deduct budget */}
      <AlertDialog open={showComplete} onOpenChange={setShowComplete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anschaffung als umgesetzt markieren?</AlertDialogTitle>
            <AlertDialogDescription>
              „{s.name}" wird als „Umgesetzt" markiert{s.preis ? ` und ${s.preis.toFixed(2).replace('.', ',')} € vom Budget abgezogen` : ''}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => { onMarkStatus?.(s.id, s.name, s.preis ?? 0, 'Umgesetzt'); setShowComplete(false); }}>
              Umsetzen & Abbuchen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showReset} onOpenChange={setShowReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stimmen zurücksetzen?</AlertDialogTitle>
            <AlertDialogDescription>Alle {s.voteCount} Stimmen für „{s.name}" werden unwiderruflich gelöscht.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => { onResetVotes(s.id, s.name); setShowReset(false); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Zurücksetzen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eintrag löschen?</AlertDialogTitle>
            <AlertDialogDescription>„{s.name}" wird unwiderruflich gelöscht, inklusive aller zugehörigen Stimmen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => { onDelete(s.id, s.name); setShowDelete(false); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Löschen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
