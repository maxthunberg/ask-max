import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Badge } from '@/design-system/ui/badge';
import { Button } from '@/design-system/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/design-system/ui/sheet';
import { Shimmer } from '@/design-system/ui/skeleton';
import { MenuItem, NavBrand, NavLink } from '@/design-system/layout/nav';
import { ThemeToggle } from '@/design-system/layout/theme-toggle';
import type { Translations } from './translations';

const APP_VERSION = 'v1.3.2';

// Light mode isn't finished yet: the toggle stays hidden on the site until it
// is. Try it on /design-system meanwhile
const SHOW_THEME_TOGGLE = false;

const openLinkedIn = () => window.open('https://www.linkedin.com/in/maxthunberg', '_blank');
const openPortfolio = () => window.open('https://maxthunberg.com', '_blank');

type SiteNavProps = {
  labels: Translations;
  // The labels are being translated, "Home" shimmers meanwhile
  translating: boolean;
  onHome: () => void;
  onComingSoon: () => void;
};

// The navbar, and below md a hamburger that opens the menu full screen
export function SiteNav({ labels, translating, onHome, onComingSoon }: SiteNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // The mobile menu only exists below md, close it if the window grows past that
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => { if (desktop.matches) setIsMobileMenuOpen(false); };
    close();
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, [isMobileMenuOpen]);

  return (
    <>
    <nav className="relative flex h-16 w-full shrink-0 items-center justify-between gap-8 px-3 md:px-4" data-name="Navbar" aria-label="Main navigation">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <NavBrand onClick={onHome} aria-label="Max Thunberg, go to home page">
            Max Thunberg
          </NavBrand>
          <Badge variant="highlight" subtle size="md" data-name="Beta tag">{APP_VERSION} Beta</Badge>
        </div>
        {/* Desktop links - hidden on mobile */}
        <div className="hidden items-center gap-6 md:flex" data-name="Links">
          <NavLink onClick={onHome} aria-label="Go to home page" className="overflow-hidden">
            <span className="relative">
              {labels.home}
              {translating && <Shimmer />}
            </span>
          </NavLink>
          <NavLink external onClick={openLinkedIn} aria-label="Visit LinkedIn profile">
            LinkedIn
          </NavLink>
          <NavLink external onClick={openPortfolio} aria-label="Visit portfolio website">
            {labels.portfolio}
          </NavLink>
          <NavLink onClick={() => onComingSoon()} aria-label="View coming soon features">
            {labels.comingSoon}
          </NavLink>
        </div>
      </div>

      <div className="flex items-center gap-1">
      {/* Dark or light mode */}
      {SHOW_THEME_TOGGLE && <ThemeToggle />}
      {/* Hamburger menu button - visible only on mobile */}
      <Button
        variant="ghost"
        size="icon-lg"
        onClick={() => setIsMobileMenuOpen(true)}
        className="opacity-80 hover:opacity-100 md:hidden"
        aria-label="Open navigation menu"
        aria-expanded={isMobileMenuOpen}
      >
        <Menu />
      </Button>
      </div>
    </nav>

    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
      <SheetContent fullScreen aria-describedby={undefined}>
        <div className="flex h-16 items-center justify-between px-3">
          <SheetTitle className="text-base font-semibold text-heading">Max Thunberg</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon-lg" className="opacity-80 hover:opacity-100" aria-label="Close navigation menu">
              <X />
            </Button>
          </SheetClose>
        </div>
        <nav className="flex flex-col gap-2 px-3 py-8" aria-label="Mobile navigation">
          <MenuItem onClick={() => { onHome(); setIsMobileMenuOpen(false); }}>
            {labels.home}
          </MenuItem>
          <MenuItem external onClick={() => { openLinkedIn(); setIsMobileMenuOpen(false); }}>
            LinkedIn
          </MenuItem>
          <MenuItem external onClick={() => { openPortfolio(); setIsMobileMenuOpen(false); }}>
            {labels.portfolio}
          </MenuItem>
          <MenuItem onClick={() => { setIsMobileMenuOpen(false); onComingSoon(); }}>
            {labels.comingSoon}
          </MenuItem>
        </nav>
      </SheetContent>
    </Sheet>
    </>
  );
}
