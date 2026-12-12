"use client";

import React, { useState } from 'react';
import type { FitCheck } from '../utils/chat-api';
import { Button } from '@/design-system/ui/button';
import { FitCheck as FitCheckLayout } from '@/design-system/chat/fit-check';
import { Input } from '@/design-system/ui/input';
import { Textarea } from '@/design-system/ui/textarea';
import { Text } from '@/design-system/ui/typography';

interface FitCheckCardProps {
  fitCheck: FitCheck;
  language: 'en' | 'sv';
  // Sends the conversation to the real Max, rejects with an error code
  onHandoff: (contact: { email: string; name: string; note: string }) => Promise<void>;
}

const TEXT = {
  en: {
    matches: '✅ Where we match',
    risks: "⚠️ Where I might not be your guy",
    unknowns: '❓ Still unclear',
    handoff: '📨 Send this to the real Max',
    handoffIntro: "I'll pass on this conversation and the fit check, so the real me doesn't start from zero.",
    email: 'Your email',
    name: 'Your name (optional)',
    note: 'Anything you want to add? (optional)',
    send: 'Send to Max',
    sending: 'Sending…',
    cancel: 'Cancel',
    privacy: 'Sends this conversation and summary to Max by email. Nothing else is saved.',
    sent: "Sent! 🎉 The real Max will get back to you. He's slower than me, but way better at coffee ☕",
    invalidEmail: "That email doesn't look quite right 🤔",
    failed: "Hmm, that didn't go through 😅 Reach out at max@maxthunberg.com instead.",
  },
  sv: {
    matches: '✅ Där vi matchar',
    risks: '⚠️ Där jag kanske inte är rätt person',
    unknowns: '❓ Fortfarande oklart',
    handoff: '📨 Skicka det här till riktiga Max',
    handoffIntro: 'Jag skickar vidare samtalet och fit checken, så att riktiga jag inte börjar från noll.',
    email: 'Din e-post',
    name: 'Ditt namn (valfritt)',
    note: 'Något du vill lägga till? (valfritt)',
    send: 'Skicka till Max',
    sending: 'Skickar…',
    cancel: 'Avbryt',
    privacy: 'Skickar samtalet och sammanfattningen till Max via mejl. Inget annat sparas.',
    sent: 'Skickat! 🎉 Riktiga Max hör av sig. Han är långsammare än jag, men mycket bättre på kaffe ☕',
    invalidEmail: 'Den e-posten ser lite konstig ut 🤔',
    failed: 'Hmm, det gick inte iväg 😅 Hör av dig på max@maxthunberg.com istället.',
  },
};

export function FitCheckCard({ fitCheck, language, onHandoff }: FitCheckCardProps) {
  const t = TEXT[language];
  const [formOpen, setFormOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const sections = [
    { title: t.matches, items: fitCheck.matches },
    { title: t.risks, items: fitCheck.risks },
    { title: t.unknowns, items: fitCheck.unknowns },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.invalidEmail);
      return;
    }
    setError('');
    setStatus('sending');
    try {
      await onHandoff({ email: email.trim(), name: name.trim(), note: note.trim() });
      setStatus('sent');
    } catch {
      setStatus('error');
      setError(t.failed);
    }
  };

  return (
    <FitCheckLayout sections={sections}>
      {status === 'sent' ? (
        <p className="text-sm">{t.sent}</p>
      ) : !formOpen ? (
        <Button onClick={() => setFormOpen(true)}>{t.handoff}</Button>
      ) : (
        <form onSubmit={handleSend} className="flex flex-col gap-2" noValidate>
          <p className="text-sm">{t.handoffIntro}</p>
          <Input type="email" required autoComplete="email" placeholder={t.email} aria-label={t.email} value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input type="text" autoComplete="name" placeholder={t.name} aria-label={t.name} value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea rows={3} placeholder={t.note} aria-label={t.note} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-0 resize-none" />
          {error && <Text size="caption" tone="destructive" role="alert">{error}</Text>}
          <div className="flex items-center gap-2">
            <Button type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? t.sending : t.send}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="font-normal text-muted-foreground"
              onClick={() => { setFormOpen(false); setError(''); setStatus('idle'); }}
            >
              {t.cancel}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t.privacy}</p>
        </form>
      )}
    </FitCheckLayout>
  );
}
