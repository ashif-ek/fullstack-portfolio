'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../../lib/api';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useRecruiterMode } from '../../context/RecruiterContext';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Briefcase, Terminal, Download } from 'lucide-react';

const UserIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);


const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isAdmin } = useAuth();
  const { isRecruiterMode, toggleRecruiterMode } = useRecruiterMode();

  const [isVisible, setIsVisible] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const lastScrollY = useRef(0);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = () => {
    setShowInstallModal(true);
  };

  const handleConfirmInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallPrompt(null);
      }
    }
    setShowInstallModal(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      setIsScrolled(currentScrollY > 10);
      
      // Hide if scrolling down past 80px, otherwise show
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      
      lastScrollY.current = currentScrollY;

      // Show header after scrolling stops
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        setIsVisible(true);
      }, 1200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, []);

  // Toggle body scroll when mobile menu or install modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen || showInstallModal ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, showInstallModal]);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Projects', href: '#projects' },
    { name: 'Journal', href: 'https://journal.ashifek.in' },
    { name: 'Contact', href: '#contact' },
  ];

  const closeMenu = () => setIsOpen(false);

  return (
    <>
    <header 
      className={`fixed w-full z-50 transition-all duration-300 ease-in-out ${isRecruiterMode ? 'top-10' : 'top-0'} ${
        isVisible || isRecruiterMode || isOpen ? 'translate-y-0' : '-translate-y-full'
      } ${
        isScrolled || isOpen ? 'bg-academic-paper/95 backdrop-blur-md border-b border-academic-border' : 'bg-transparent'
      }`}
    >
      <div className="w-full px-6 md:px-10 lg:px-16 py-3">
        <div className="flex justify-between items-center">
          <Link
            href="/#hero"
            className="text-2xl font-serif font-bold text-academic-primary cursor-pointer tracking-tight"
            aria-label="Ashif E.K Home"
          >
            Ashif E.K
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="relative cursor-pointer py-1 text-sm font-medium text-academic-muted hover:text-academic-primary transition-colors uppercase tracking-widest"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Action Button */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
            <button
              onClick={handleInstallClick}
              className="academic-button text-sm uppercase tracking-widest flex items-center gap-1.5 cursor-pointer"
              aria-label="Install PWA"
              title="Install App (PWA)"
            >
              <span>PWA</span>
              <Download size={14} />
            </button>
            <Link
              href="/#contact"
              className="academic-button text-sm uppercase tracking-widest"
              aria-label="Contact Ashif"
            >
              Collaborate
            </Link>
            <div className="hidden lg:flex items-center space-x-2">
              <Link
                href="/terminal"
                className="text-academic-muted hover:text-academic-primary transition-colors cursor-pointer p-2 focus:outline-none flex items-center gap-2"
                aria-label="Interactive Terminal"
              >
                <Terminal size={20} />
                <span className="sr-only">Interactive Terminal</span>
              </Link>
              <Link
                href="/login"
                className="text-academic-muted hover:text-academic-primary transition-colors cursor-pointer p-2 focus:outline-none flex items-center gap-2"
                aria-label="Admin Login"
              >
                <UserIcon />
                <span className="sr-only">Admin Login</span>
              </Link>
              <button
                onClick={toggleRecruiterMode}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300 ${isRecruiterMode
                    ? 'bg-academic-accent/10 border-academic-accent text-academic-accent shadow-sm'
                    : 'bg-academic-paper border-academic-border text-academic-muted hover:border-academic-primary hover:text-academic-primary'
                  }`}
                aria-label="Toggle Recruiter Mode"
              >
                <Briefcase size={14} className={isRecruiterMode ? 'animate-pulse' : ''} />
                <span className="text-[10px] font-black uppercase tracking-widest hidden xl:inline">
                   {isRecruiterMode ? 'Recruiter Mode' : 'Standard View'}
                </span>
              </button>
            </div>
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden focus:outline-none p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
          >
            <div className="w-6 h-5 relative flex flex-col justify-between">
              <span className={`block h-0.5 w-6 bg-academic-primary transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`block h-0.5 w-4 bg-academic-primary transition-all duration-300 ml-auto ${isOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-academic-primary transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-500 ease-in-out bg-academic-paper/95 backdrop-blur-md absolute w-full left-0 px-6
              ${isOpen ? 'max-h-screen opacity-100 border-b border-academic-border' : 'max-h-0 opacity-0'}
            `}
        >
          <div className="py-8 space-y-6 text-center">
            {navLinks.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block text-lg font-serif text-academic-primary transition-colors cursor-pointer"
                onClick={closeMenu}
              >
                {item.name}
              </Link>
            ))}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
              <button
                onClick={() => {
                  closeMenu();
                  handleInstallClick();
                }}
                className="academic-button uppercase tracking-widest flex items-center gap-1.5 cursor-pointer"
                aria-label="Install PWA"
              >
                <span>PWA</span>
                <Download size={14} />
              </button>
              <Link
                href="/#contact"
                onClick={closeMenu}
                className="inline-block academic-button uppercase tracking-widest"
              >
                Collaborate
              </Link>
            </div>
            
            <div className="px-6 pb-4">
              <button
                onClick={() => {
                  toggleRecruiterMode();
                  closeMenu();
                }}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full border transition-all duration-300 ${isRecruiterMode
                    ? 'bg-academic-accent/10 border-academic-accent text-academic-accent shadow-sm'
                    : 'bg-academic-paper border-academic-border text-academic-muted hover:border-academic-primary hover:text-academic-primary'
                  }`}
                aria-label="Toggle Recruiter Mode"
              >
                <Briefcase size={16} className={isRecruiterMode ? 'animate-pulse' : ''} />
                <span className="text-xs font-black uppercase tracking-widest">
                  {isRecruiterMode ? 'Recruiter Mode Active' : 'Standard View'}
                </span>
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
                <Link
                  href="/terminal"
                  onClick={closeMenu}
                  className="text-academic-muted hover:text-academic-primary transition-colors cursor-pointer text-sm flex items-center gap-2"
                >
                  <Terminal size={20} /> Interactive Terminal
                </Link>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="text-academic-muted hover:text-academic-primary transition-colors cursor-pointer text-sm flex items-center gap-2"
                >
                  <UserIcon /> {isAdmin ? 'Dashboard Options' : 'Admin Login'}
                </Link>
              <div>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

      {/* Modern PWA Install Modal */}
      {showInstallModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowInstallModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-academic-border bg-academic-paper p-6 shadow-2xl text-academic-text"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-academic-primary/10 border border-academic-border flex items-center justify-center text-academic-primary">
                <Download size={20} />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-academic-primary">
                  Install Ashif E.K App
                </h3>
                <p className="text-xs text-academic-muted">
                  Progressive Web App (PWA)
                </p>
              </div>
            </div>

            <p className="text-sm text-academic-muted leading-relaxed mb-6">
              {installPrompt
                ? 'Install this portfolio on your device for instant launch, standalone window mode, and offline access.'
                : 'Add this portfolio to your home screen or desktop using your browser menu ("Install App" or "Add to Home Screen").'}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 rounded-lg border border-academic-border text-xs font-bold uppercase tracking-widest text-academic-muted hover:text-academic-primary hover:border-academic-primary transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmInstall}
                className="academic-button text-xs uppercase tracking-widest flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>{installPrompt ? 'Install' : 'Download'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;



