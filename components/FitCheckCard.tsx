"use client";

import React, { useState } from 'react';
import type { FitCheck } from '../utils/chat-api';
import { Button } from '@/design-system/ui/button';
import { FitCheck as FitCheckLayout } from '@/design-system/chat/fit-check';
import { HandoffForm, type HandoffContact } from './HandoffForm';

interface FitCheckCardProps {
  fitCheck: FitCheck;
  language: 'en' | 'sv';
  // Sends the conversation to the real Max, rejects with an error code
  onHandoff: (contact: HandoffContact) => Promise<void>;
}

const TEXT = {
  en: {
    matches: '✅ Where we match',
    risks: "⚠️ Where I might not be your guy",
    unknowns: '❓ Still unclear',
    handoff: '📨 Send this to the real Max',
    handoffIntro: "I'll pass on this conversation and the fit check, so the real me doesn't start from zero.",
  },
  sv: {
    matches: '✅ Där vi matchar',
    risks: '⚠️ Där jag kanske inte är rätt person',
    unknowns: '❓ Fortfarande oklart',
    handoff: '📨 Skicka det här till riktiga Max',
    handoffIntro: 'Jag skickar vidare samtalet och fit checken, så att riktiga jag inte börjar från noll.',
  },
};

export function FitCheckCard({ fitCheck, language, onHandoff }: FitCheckCardProps) {
  const t = TEXT[language];
  const [formOpen, setFormOpen] = useState(false);

  const sections = [
    { title: t.matches, items: fitCheck.matches },
    { title: t.risks, items: fitCheck.risks },
    { title: t.unknowns, items: fitCheck.unknowns },
  ];

  return (
    <FitCheckLayout sections={sections}>
      {formOpen ? (
        <HandoffForm language={language} intro={t.handoffIntro} onHandoff={onHandoff} onCancel={() => setFormOpen(false)} />
      ) : (
        <Button onClick={() => setFormOpen(true)}>{t.handoff}</Button>
      )}
    </FitCheckLayout>
  );
}
