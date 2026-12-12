import { BookOpen, Brain, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/design-system/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/design-system/ui/dialog';
import { FeatureItem } from '@/design-system/layout/feature-item';
import type { Translations } from './translations';

type UpcomingPlansDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  t: Translations;
};

// "Coming soon": what Max plans to improve. Closes on Escape and outside clicks (Dialog does that)
export function UpcomingPlansDialog({ open, onOpenChange, t }: UpcomingPlansDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t.comingSoonTitle}</DialogTitle>
          <DialogDescription>{t.comingSoonDescription}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <FeatureItem icon={<Brain />} title={t.plan1Title} description={t.plan1Description} />
          <FeatureItem icon={<ImageIcon />} title={t.plan2Title} description={t.plan2Description} />
          <FeatureItem icon={<BookOpen />} title={t.plan3Title} description={t.plan3Description} />
        </div>
        <div className="flex justify-end">
          <DialogClose asChild>
            <Button variant="secondary">{t.comingSoonClose}</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
