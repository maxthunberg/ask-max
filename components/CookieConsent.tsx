import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/design-system/ui/button';
import { Card } from '@/design-system/ui/card';
import { Heading, Text } from '@/design-system/ui/typography';
import { duration, ease } from '@/design-system/motion';

interface CookieConsentProps {
  language: 'en' | 'sv';
}

export function CookieConsent({ language }: CookieConsentProps) {
  const [showBanner, setShowBanner] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Show banner after a short delay
      setTimeout(() => {
        setShowBanner(true);
      }, 1000);
    } else if (consent === 'accepted') {
      // Initialize Google Analytics if already accepted
      initializeGoogleAnalytics();
    }
  }, []);

  const initializeGoogleAnalytics = () => {
    // Add gtag.js script
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = 'https://www.googletagmanager.com/gtag/js?id=G-XD7R2W1EFV';
    document.head.appendChild(script1);

    // Add gtag configuration
    const script2 = document.createElement('script');
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-XD7R2W1EFV');
    `;
    document.head.appendChild(script2);
  };

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    initializeGoogleAnalytics();
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 300);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 300);
  };

  const translations = {
    en: {
      title: 'Cookie preferences',
      description: "I want to track your usage of this website to make digital me more like real me. But only if you accept of course.",
      accept: 'Accept cookies',
      decline: 'Decline cookies'
    },
    sv: {
      title: 'Cookie-inställningar',
      description: 'Jag kommer att spåra din interaktion med sajten för att göra mig mer lik mig själv. Du väljer om du vill att jag ska göra det.',
      accept: 'Acceptera',
      decline: 'Neka'
    }
  };

  const t = translations[language];

  if (!showBanner) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: duration.slow, ease }}
          className="fixed bottom-0 left-0 right-0 z-(--z-banner) p-4"
          role="dialog"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-description"
        >
          <Card className="mx-auto max-w-180 bg-dialog/95 p-4 shadow-banner backdrop-blur-xl md:p-5">
            <div className="flex flex-col items-start gap-4 md:flex-row md:items-center">
              <div className="flex flex-1 flex-col gap-1">
                <Heading id="cookie-title" size="label" className="leading-5.5">
                  {t.title}
                </Heading>
                <Text id="cookie-description" size="sm" tone="muted">
                  {t.description}
                </Text>
              </div>
              {/* Same weight for both choices: declining is as easy as accepting */}
              <div className="flex w-full gap-2 md:w-auto md:shrink-0">
                <Button variant="secondary" onClick={handleDecline} className="flex-1 md:flex-initial">
                  {t.decline}
                </Button>
                <Button variant="secondary" onClick={handleAccept} className="flex-1 md:flex-initial">
                  {t.accept}
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}