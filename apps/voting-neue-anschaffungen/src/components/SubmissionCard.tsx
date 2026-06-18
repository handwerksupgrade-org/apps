import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ExternalLink, Users } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { GetSubmissionsOutputType } from 'zite-endpoints-sdk';

type Submission = GetSubmissionsOutputType['submissions'][0];

const priorityColor: Record<string, string> = {
  Hoch: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Mittel: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Niedrig: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
};

export default function SubmissionCard({ submission: s, onVote }: { submission: Submission; onVote: () => void }) {
  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate">{s.name}</h3>
            <p className="text-sm text-muted-foreground">von {s.vorgeschlagenVon || '–'}</p>
          </div>
          <Button size="sm" variant="outline" onClick={onVote} className="shrink-0 gap-1.5">
            <ThumbsUp className="h-3.5 w-3.5" />
            Voten
          </Button>
        </div>

        {s.begruendung && (
          <p className="text-sm text-muted-foreground line-clamp-2">{s.begruendung}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {s.kategorie && <Badge variant="secondary">{s.kategorie}</Badge>}
          {s.prioritaet && (
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${priorityColor[s.prioritaet] || 'bg-muted text-muted-foreground'}`}>
              {s.prioritaet}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-sm font-medium text-primary cursor-default">
                  <ThumbsUp className="h-4 w-4" />
                  {s.voteCount}
                  {s.voters.length > 0 && <Users className="h-3.5 w-3.5 ml-1 text-muted-foreground" />}
                </div>
              </TooltipTrigger>
              {s.voters.length > 0 && (
                <TooltipContent>
                  <p className="text-xs">{s.voters.join(', ')}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {s.preis != null && <span>{s.preis.toFixed(2).replace('.', ',')} €</span>}
            {s.bestelllink && (
              <a href={s.bestelllink} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
