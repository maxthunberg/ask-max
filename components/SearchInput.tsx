"use client";

import React, { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import { AudioLines, MicOff } from 'lucide-react';
import { PromptInput } from '@/design-system/chat/prompt-input';
import { Alert } from '@/design-system/ui/alert';
import { Button } from '@/design-system/ui/button';
import { Shimmer } from '@/design-system/ui/skeleton';
import { Text } from '@/design-system/ui/typography';
import { cn } from '@/design-system/lib/utils';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  showDisclaimer?: boolean;
  disclaimerText?: string;
  language?: string;
  showPlaceholderSkeleton?: boolean;
  showDisclaimerSkeleton?: boolean;
  isChatMode?: boolean;
  showVoiceButton?: boolean;
}

export interface SearchInputRef {
  focus: () => void;
}

const BASE_TEXT_EN = "Ask me about ";
const ROTATING_WORDS_EN = [
  "UX",
  "leadership",
  "designing systems",
  "golf",
  "whatever you feel like"
];

const BASE_TEXT_SV = "Fråga mig om ";
const ROTATING_WORDS_SV = [
  "UX",
  "ledarskap",
  "att designa system",
  "golf",
  "vad du vill"
];

export const SearchInput = forwardRef<SearchInputRef, SearchInputProps>((props, ref) => {
  const {
    value,
    onChange,
    onSubmit,
    disabled = false,
    isLoading = false,
    showDisclaimer = false,
    disclaimerText = "Just like the real Max, my digital twin can also make mistakes.",
    language = 'en',
    showPlaceholderSkeleton = false,
    showDisclaimerSkeleton = false,
    isChatMode = false,
    showVoiceButton = false,
  } = props;

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const initialValueRef = useRef<string>(''); // Track the initial value when voice starts
  const submitButtonRef = useRef<HTMLButtonElement>(null); // Ref to submit button for auto-submit
  
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0);
  const [displayedPlaceholder, setDisplayedPlaceholder] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Expose focus method to parent
  useImperativeHandle(ref, () => ({
    focus: () => {
      textareaRef.current?.focus();
    }
  }));

  // Typing and deleting animation effect
  useEffect(() => {
    // If in chat mode, show static text instead of animating
    if (isChatMode) {
      const staticText = language === 'sv' 
        ? 'Fråga mig om vad du vill' 
        : 'Ask me about whatever you feel like';
      setDisplayedPlaceholder(staticText);
      return;
    }

    // Select the correct base text and rotating words based on language
    const BASE_TEXT = language === 'sv' ? BASE_TEXT_SV : BASE_TEXT_EN;
    const ROTATING_WORDS = language === 'sv' ? ROTATING_WORDS_SV : ROTATING_WORDS_EN;
    
    // Text that changes by itself is motion too: with reduced motion the
    // first topic just stays
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedPlaceholder(BASE_TEXT + ROTATING_WORDS[0]);
      return;
    }

    const targetWord = ROTATING_WORDS[currentPlaceholderIndex];
    let charIndex = 0;
    let isDeleting = false;
    let timeoutId: NodeJS.Timeout;

    const animate = () => {
      if (!isDeleting) {
        // Typing phase
        if (charIndex <= targetWord.length) {
          setDisplayedPlaceholder(BASE_TEXT + targetWord.slice(0, charIndex));
          charIndex++;
          timeoutId = setTimeout(animate, 80); // Type speed
        } else {
          // Finished typing, wait before deleting
          timeoutId = setTimeout(() => {
            isDeleting = true;
            charIndex = targetWord.length;
            animate();
          }, 2000); // Pause at the end
        }
      } else {
        // Deleting phase
        if (charIndex > 0) {
          setDisplayedPlaceholder(BASE_TEXT + targetWord.slice(0, charIndex));
          charIndex--;
          timeoutId = setTimeout(animate, 50); // Delete speed (faster)
        } else {
          // Finished deleting, move to next word
          setCurrentPlaceholderIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
        }
      }
    };

    animate();

    return () => clearTimeout(timeoutId);
  }, [currentPlaceholderIndex, language, isChatMode]);

  // Voice recognition setup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true; // Changed to true for better Chrome compatibility
        recognitionRef.current.interimResults = true; // Enable interim results for better UX
        recognitionRef.current.lang = language === 'sv' ? 'sv-SE' : 'en-US';
        recognitionRef.current.maxAlternatives = 1;

        recognitionRef.current.onresult = (event: any) => {
          // Build complete transcript from all results
          let completeTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            completeTranscript += event.results[i][0].transcript;
          }
          
          // Update input with initial value + complete transcript
          const newValue = initialValueRef.current + (initialValueRef.current ? ' ' : '') + completeTranscript;
          onChange(newValue);
          
          // Check if we have any final results
          let hasFinalResult = false;
          for (let i = 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              hasFinalResult = true;
              break;
            }
          }
          
          // Stop listening when we have a final result (Chrome)
          if (hasFinalResult) {
            setIsListening(false);
            setVoiceError(null);
            
            // Stop recognition
            try {
              recognitionRef.current?.stop();
            } catch (e) {
              // Ignore
            }
            
            // Stop and cleanup audio stream after recognition
            if (audioStreamRef.current) {
              audioStreamRef.current.getTracks().forEach(track => track.stop());
              audioStreamRef.current = null;
            }
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          
          // Cleanup audio stream on error
          if (audioStreamRef.current) {
            audioStreamRef.current.getTracks().forEach(track => track.stop());
            audioStreamRef.current = null;
          }
          
          // Ignore "no-speech" errors - they happen too frequently in Chrome
          if (event.error === 'no-speech') {
            // Don't show error, don't stop listening
            // User might just be pausing
            return;
          }
          
          setIsListening(false);
          
          // Show user-friendly error messages for other errors
          if (event.error === 'not-allowed') {
            setVoiceError(language === 'sv' 
              ? 'Mikrofon åtkomst nekad. Vänligen tillåt mikrofonåtkomst i din webbläsares inställningar.' 
              : 'Microphone access denied. Please allow microphone access in your browser settings.');
          } else if (event.error === 'network') {
            setVoiceError(language === 'sv' 
              ? 'Nätverksfel. Kontrollera din internetanslutning.' 
              : 'Network error. Please check your internet connection.');
          } else if (event.error === 'audio-capture') {
            setVoiceError(language === 'sv' 
              ? 'Kunde inte komma åt mikrofonen. Kontrollera att din mikrofon fungerar.' 
              : 'Could not access microphone. Please check that your microphone is working.');
          } else if (event.error === 'aborted') {
            // Recognition was aborted - this is normal when user stops manually
            // Don't show error
          } else {
            setVoiceError(language === 'sv' 
              ? `Röstinmatningsfel: ${event.error}` 
              : `Voice input error: ${event.error}`);
          }
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
          
          // Cleanup audio stream when recognition ends
          if (audioStreamRef.current) {
            audioStreamRef.current.getTracks().forEach(track => track.stop());
            audioStreamRef.current = null;
          }
          
          // Auto-submit after voice input
          // Use timeout to ensure React state has fully updated
          setTimeout(() => {
            // Programmatically click the submit button
            if (submitButtonRef.current && !submitButtonRef.current.disabled) {
              submitButtonRef.current.click();
            }
          }, 800); // 800ms should be enough for React state to update
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors when stopping
        }
      }
    };
  }, [language]);

  const toggleVoiceRecognition = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!recognitionRef.current) {
      setVoiceError(language === 'sv' 
        ? 'Röstinmatning stöds inte i din webbläsare' 
        : 'Voice input is not supported in your browser');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Silent fail when stopping
      }
      setIsListening(false);
      
      // Cleanup audio stream when manually stopping
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
        audioStreamRef.current = null;
      }
    } else {
      // Clear any previous errors
      setVoiceError(null);
      
      // Request microphone permission first
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        recognitionRef.current.start();
        setIsListening(true);
        initialValueRef.current = value; // Store the initial value
      } catch (error: any) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          setVoiceError(language === 'sv' 
            ? 'Mikrofon åtkomst nekad. Tillåt mikrofonåtkomst i din webbläsares inställningar.' 
            : 'Microphone access denied. Please allow microphone access in your browser settings.');
        } else if (error.name === 'NotFoundError') {
          setVoiceError(language === 'sv' 
            ? 'Ingen mikrofon hittades. Anslut en mikrofon och försök igen.' 
            : 'No microphone found. Please connect a microphone and try again.');
        } else {
          setVoiceError(language === 'sv' 
            ? 'Kunde inte komma åt mikrofonen.' 
            : 'Could not access microphone.');
        }
      }
    }
  };

  // Auto-hide error after 5 seconds
  useEffect(() => {
    if (voiceError) {
      const timer = setTimeout(() => {
        setVoiceError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [voiceError]);

  return (
    <div className="flex w-full flex-col items-start gap-2">
      <PromptInput
        ref={textareaRef}
        submitRef={submitButtonRef}
        value={value}
        onValueChange={onChange}
        onSubmit={onSubmit}
        loading={isLoading}
        disabled={disabled}
        maxLength={2000} // Same limit as the server
        placeholder={displayedPlaceholder}
        aria-label="Ask Max a question"
        aria-describedby={showDisclaimer ? 'disclaimer-text' : undefined}
        submitLabel={isLoading ? 'Sending message...' : 'Send message'}
        overlay={showPlaceholderSkeleton && <Shimmer />}
        actions={showVoiceButton && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleVoiceRecognition}
            disabled={disabled}
            className={cn('shrink-0 [&_svg]:size-6', isListening && 'animate-pulse bg-highlight text-highlight-foreground hover:bg-highlight')}
            data-name="Button Voice"
            aria-label={isListening ? (language === 'sv' ? 'Sluta lyssna' : 'Stop listening') : (language === 'sv' ? 'Börja lyssna' : 'Start voice input')}
          >
            <AudioLines strokeWidth={1.5} />
          </Button>
        )}
      />

      {showDisclaimer && (
        <div className="relative flex w-full justify-center">
          <Text id="disclaimer-text" size="xs" tone="muted" className="text-center opacity-70">
            {disclaimerText}
          </Text>
          {showDisclaimerSkeleton && <Shimmer />}
        </div>
      )}

      {voiceError && (
        <Alert variant="destructive" size="sm" aria-live="polite" className="animate-in fade-in slide-in-from-top-2 duration-slow">
          <MicOff />
          <p>{voiceError}</p>
        </Alert>
      )}

      {isListening && (
        <Alert variant="highlight" size="sm" role="status" aria-live="polite" className="animate-in fade-in slide-in-from-top-2 duration-slow">
          <AudioLines className="animate-pulse" />
          <p>{language === 'sv' ? 'Lyssnar... Prata på svenska' : 'Listening... Speak in English'}</p>
        </Alert>
      )}
    </div>
  );
});

SearchInput.displayName = 'SearchInput';
