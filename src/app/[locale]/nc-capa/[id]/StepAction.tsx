'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { completeCapaStep } from '@/server/actions/nc-capa';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/useToast';
import { Check } from 'lucide-react';

interface Props {
  stepId: string;
  stepNum: number;
  status: string;
}

export function StepAction({ stepId, stepNum, status }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const done = status === 'DONE' || status === 'COMPLETED';

  if (done) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-2xs text-status-success">
        <Check className="h-3 w-3" /> DONE
      </span>
    );
  }

  const markDone = () => {
    start(async () => {
      const res = await completeCapaStep({
        stepId,
        status: 'DONE',
      });
      if (res.ok) {
        toast({
          variant: 'success',
          title: `D${stepNum} · DONE`,
          description: 'CAPA step marked complete — DB updated, CAPA progress recomputed.',
        });
        router.refresh();
      } else {
        toast({
          variant: 'danger',
          title: `Failed to complete D${stepNum}`,
          description: res.error.message,
        });
      }
    });
  };

  return (
    <Button variant="ghost" size="sm" onClick={markDone} disabled={pending}>
      <Check className="mr-1 h-3 w-3" />
      {pending ? '…' : 'Complete'}
    </Button>
  );
}
