'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ExperienceSection } from './components/ExperienceSection';
import { EducationSection } from './components/EducationSection';
import { ProjectsGallery } from './components/ProjectsGallery';
import { SkillsSection } from './components/SkillsSection';
import { InteractiveTerminal } from './components/InteractiveTerminal';
import { ContactSection } from './components/ContactSection';
import { PrintableCV } from './components/PrintableCV';
import { CVPreviewModal } from './components/CVPreviewModal';
import { Language, TRANSLATIONS } from './data/translations';
import { PERSONAL_INFO } from './data/portfolioData';
import { ArrowUp, Download, Terminal, Cpu, Github } from 'lucide-react';

const META = {
  en: {
    title: 'Hasan Mohamad | Robotics Engineer & Full-Stack Developer',
    description:
      'Portfolio of Hasan Mohamad (حسن محمد) — Robotics & Intelligent Systems engineer and Full-Stack developer crafting 3D web experiences, SolidWorks/C++ IoT hardware and Next.js / NestJS production platforms.',
  },
  ar: {
    title: 'حسن محمد | مهندس روبوتات ومطور برمجيات شامل',
    description:
      'بورتفوليو حسن محمد — مهندس روبوتات وأنظمة ذكية ومطور برمجيات شامل: تجارب ويب ثلاثية الأبعاد، نمذجة SolidWorks، أنظمة C++/IoT المضمنة، ومنصات Next.js / NestJS الإنتاجية.',
  },
};

export default function PortfolioPage() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [language, setLanguage] = useState<Language>('en');
  const [isCVModalOpen, setIsCVModalOpen] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Restore saved preferences (and ?lang=ar for PDF generation) after mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const queryLang = params.get('lang');
      const savedLang = localStorage.getItem('portfolio-lang');
      const initialLang = queryLang || savedLang;
      if (initialLang === 'ar' || initialLang === 'en') {
        setLanguage(initialLang);
      }
      const savedTheme = localStorage.getItem('portfolio-theme');
      if (savedTheme === 'light') setIsDark(false);
      if (savedTheme === 'dark') setIsDark(true);
    } catch {
      // ignore storage access errors
    }
  }, []);

  // Sync dark class on html root + persist theme
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Sync document language, direction, title & meta description
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language === 'ar' ? 'ar' : 'en';
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = META[language].title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', META[language].description);
    try {
      localStorage.setItem('portfolio-lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  // Scroll listener for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePrintCV = () => {
    window.print();
  };

  const handleDownloadCV = () => {
    const url = language === 'ar' ? PERSONAL_INFO.cvUrlAr : PERSONAL_INFO.cvUrlEn;
    const fileName = language === 'ar' ? 'Hasan-Mohamad-CV-AR.pdf' : 'Hasan-Mohamad-CV-EN.pdf';
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark 
        ? 'bg-[#0b1329] text-slate-100 cyber-grid-bg bg-academic-pattern' 
        : 'bg-slate-50 text-slate-900 cyber-grid-bg-light bg-academic-pattern'
    }`}>
      
      {/* 
        PRINTABLE SINGLE-PAGE EXECUTIVE CV 
        Only visible when browser is in @media print mode 
      */}
      <PrintableCV language={language} />

      {/* SCREEN VIEW ONLY WRAPPER */}
      <div className="screen-only-container">
        
        {/* TOP NAVIGATION BAR */}
        <Navbar
          isDark={isDark}
          setIsDark={setIsDark}
          language={language}
          setLanguage={setLanguage}
          onOpenCVModal={() => setIsCVModalOpen(true)}
          onDownloadCV={handleDownloadCV}
        />

        {/* MAIN BODY CONTENT */}
        <main className="relative">
          {/* HERO SECTION */}
          <HeroSection
            language={language}
            onDownloadCV={handleDownloadCV}
            onOpenCVModal={() => setIsCVModalOpen(true)}
          />

          {/* PROFESSIONAL EXPERIENCE */}
          <ExperienceSection language={language} />

          {/* ACADEMIC FOUNDATION & EDUCATION */}
          <EducationSection language={language} />

          {/* PROJECTS & RESEARCH SHOWCASE (With Filter Tabs) */}
          <ProjectsGallery language={language} />

          {/* TECHNICAL SKILLS & TOOLKIT */}
          <SkillsSection language={language} />

          {/* INTERACTIVE CYBER CLI TERMINAL */}
          <InteractiveTerminal language={language} onPrintCV={handlePrintCV} />

          {/* CONTACT & MESSAGE COMPOSER */}
          <ContactSection language={language} onDownloadCV={handleDownloadCV} onPrintCV={handlePrintCV} />
        </main>

        {/* FOOTER */}
        <footer className="border-t py-8 backdrop-blur-md text-xs no-print border-slate-200 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-[#0b1329]/80 dark:text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono-code text-slate-700 dark:text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{language === 'ar' ? PERSONAL_INFO.nameArabic : PERSONAL_INFO.name} ({language === 'ar' ? PERSONAL_INFO.name : PERSONAL_INFO.nameArabic})</span>
              <span className="text-slate-400 dark:text-slate-500">• {language === 'ar' ? PERSONAL_INFO.roleArabic : PERSONAL_INFO.role}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1 font-mono-code"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <span>•</span>
              <a 
                href={PERSONAL_INFO.instagramUrl} 
                target="_blank" 
                rel="noreferrer"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors font-mono-code"
              >
                @{PERSONAL_INFO.instagram}
              </a>
              <span>•</span>
              <span>{language === 'ar' ? PERSONAL_INFO.locationArabic : PERSONAL_INFO.location}</span>
              <span>•</span>
              <span>{new Date().getFullYear()} © {language === 'ar' ? TRANSLATIONS.ar.footer.rights : TRANSLATIONS.en.footer.rights}</span>
            </div>
          </div>
        </footer>

        {/* FLOATING ACTION / SCROLL TO TOP */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            aria-label={language === 'ar' ? 'العودة إلى الأعلى' : 'Scroll to top'}
            className="fixed bottom-6 end-6 z-40 p-3 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-600 dark:text-amber-400 backdrop-blur-md shadow-xl border border-amber-500/40 transition-all cursor-pointer no-print active:scale-90"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        {/* A4 CV MODAL PREVIEW */}
        <CVPreviewModal
          language={language}
          isOpen={isCVModalOpen}
          onClose={() => setIsCVModalOpen(false)}
          onPrint={handlePrintCV}
        />

      </div>
    </div>
  );
}
