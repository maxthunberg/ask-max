"use client";

import React, { useState } from 'react';
import { Button } from '@/design-system/ui/button';
import { Input } from '@/design-system/ui/input';
import { Textarea } from '@/design-system/ui/textarea';
import { Text } from '@/design-system/ui/typography';

// The form that sends the conversation to the real Max by email: the
// visitor's email, name and a note. Used under a fit check and when Digital
// Max offers to put the visitor in touch. What's typed here goes straight to
// Max, never to the model.

export type HandoffContact = { email: string; name: string; note: string };

interface HandoffFormProps {
  language: 'en' | 'sv';
  /** Shown above the fields */
  intro: string;
  // Sends the conversation to the real Max, rejects with an error code
  onHandoff: (contact: HandoffContact) => Promise<void>;
  onCancel: () => void;
}

const TEXT = {
  en: {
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

export function HandoffForm({ language, intro, onHandoff, onCancel }: HandoffFormProps) {
  const t = TEXT[language];
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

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

  if (status === 'sent') return <p className="text-sm">{t.sent}</p>;

  return (
    <form onSubmit={handleSend} className="flex flex-col gap-2" noValidate data-name="Handoff form">
      <p className="text-sm">{intro}</p>
      <Input type="email" required autoComplete="email" placeholder={t.email} aria-label={t.email} value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input type="text" autoComplete="name" placeholder={t.name} aria-label={t.name} value={name} onChange={(e) => setName(e.target.value)} />
      <Textarea rows={3} placeholder={t.note} aria-label={t.note} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-0 resize-none" />
      {error && <Text size="sm" tone="destructive" role="alert">{error}</Text>}
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? t.sending : t.send}
        </Button>
        <Button type="button" variant="ghost" className="font-normal text-muted-foreground" onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t.privacy}</p>
    </form>
  );
}
