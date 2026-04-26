'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Dialog,
  DialogFooter,
  FormField,
  Input,
  Select,
  useToast,
} from '@/components/ui';

interface NewAuditPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewAuditPlanDialog({ open, onOpenChange }: NewAuditPlanDialogProps) {
  const t = useTranslations('audits');
  const tCommon = useTranslations('common');
  const tActions = useTranslations('actions');
  const { toast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [scheduledFor, setScheduledFor] = useState(() =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  );
  const [frequency, setFrequency] = useState('12');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Demo: the full server action requires a productId/programId picker
      // which would be a separate flow. For now we just acknowledge.
      toast({
        variant: 'success',
        title: t('newPlan'),
        description: `${t('new.dateLabel')} · ${scheduledFor}`,
      });
      onOpenChange(false);
    } catch (err) {
      toast({
        variant: 'danger',
        title: tCommon('error'),
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('new.title')}
      description={t('new.description')}
      footer={
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {tActions('cancel')}
          </Button>
          <Button
            variant="primary"
            loading={submitting}
            onClick={handleSubmit}
            type="submit"
          >
            {t('new.createRun')}
          </Button>
        </DialogFooter>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label={t('new.dateLabel')}>
          <Input
            type="date"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
          />
        </FormField>
        <FormField label={t('columns.frequency')}>
          <Select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <option value="1">{t('frequency.monthly')}</option>
            <option value="3">{t('frequency.quarterly')}</option>
            <option value="6">{t('frequency.semiAnnual')}</option>
            <option value="12">{t('frequency.annual')}</option>
          </Select>
        </FormField>
      </form>
    </Dialog>
  );
}
