import React, { useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/translations';
import { Mail, Phone, MapPin, Instagram, Copy, Check, Send, Download, Sparkles, MessageSquare, Github, MessageCircle, FileText, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ContactSectionProps {
  language: Language;
  onDownloadCV: () => void;
  onPrintCV: () => void;
}

type FormStatus = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

export const ContactSection: React.FC<ContactSectionProps> = ({ language, onDownloadCV }) => {
  const t = TRANSLATIONS[language].contact;
  const isAr = language === 'ar';
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      // clipboard unavailable
    }
  };

  const openMailtoFallback = () => {
    const mailtoUrl = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
      subject || (isAr ? 'استفسار حول مشروع هندسي / برمجي' : 'Inquiry regarding Robotics & Full-Stack Development')
    )}&body=${encodeURIComponent(`${message}\n\n— ${name}${email ? ` (${email})` : ''}`)}`;
    window.location.href = mailtoUrl;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, company: honeypot }),
      });
      if (res.ok) {
        setStatus('sent');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        return;
      }
      if (res.status === 400) {
        setStatus('error');
        return;
      }
      // Endpoint not configured (local dev / no email key yet) → mailto fallback
      openMailtoFallback();
      setStatus('fallback');
    } catch {
      openMailtoFallback();
      setStatus('fallback');
    }
  };

  const copyBtnClass = 'p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 transition-all cursor-pointer';

  return (
    <section id="contact" className="py-16 border-t border-slate-200 dark:border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-mono-code mb-2">
            <Mail className="w-3.5 h-3.5" />
            <span>{t.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white font-mono-code tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
            {t.subtitle}
          </p>
        </div>

        {/* 2-COLUMN CONTACT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: DIRECT CONTACT CARDS (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* EMAIL CARD */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-white/5 hover:border-amber-500/40 glass-card-hover flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">{t.emailLabel}</span>
                  <a 
                    href={`mailto:${PERSONAL_INFO.email}`} 
                    dir="ltr"
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-300 block font-mono-code transition-colors break-all"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                </div>
              </div>
              <button
                onClick={() => handleCopy(PERSONAL_INFO.email, 'email')}
                className={copyBtnClass}
                title={t.copyTooltip}
                aria-label={t.copyTooltip}
              >
                {copiedKey === 'email' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* PHONE / WHATSAPP CARD */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-white/5 hover:border-emerald-500/40 glass-card-hover flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">{t.phoneLabel}</span>
                  <a 
                    href={`tel:${PERSONAL_INFO.phone}`} 
                    dir="ltr"
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-300 block font-mono-code transition-colors"
                  >
                    {PERSONAL_INFO.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={PERSONAL_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  title={t.whatsappLabel}
                  aria-label={t.whatsappLabel}
                  className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleCopy(PERSONAL_INFO.phone, 'phone')}
                  className={copyBtnClass}
                  title={t.copyTooltip}
                  aria-label={t.copyTooltip}
                >
                  {copiedKey === 'phone' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* GITHUB CARD */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-white/5 hover:border-sky-500/40 glass-card-hover flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 shrink-0">
                  <Github className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">{t.githubLabel}</span>
                  <a 
                    href={PERSONAL_INFO.githubUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    dir="ltr"
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-300 block font-mono-code transition-colors"
                  >
                    @{PERSONAL_INFO.github}
                  </a>
                </div>
              </div>
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noreferrer"
                title="Open GitHub"
                aria-label="Open GitHub"
                className={copyBtnClass}
              >
                <Github className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </a>
            </div>

            {/* INSTAGRAM CARD */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-white/5 hover:border-amber-500/40 glass-card-hover flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                  <Instagram className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">{t.instagramLabel}</span>
                  <a 
                    href={PERSONAL_INFO.instagramUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    dir="ltr"
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-300 block font-mono-code transition-colors"
                  >
                    @{PERSONAL_INFO.instagram}
                  </a>
                </div>
              </div>
              <a
                href={PERSONAL_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                title="Open Instagram"
                aria-label="Open Instagram"
                className={copyBtnClass}
              >
                <Instagram className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </a>
            </div>

            {/* LOCATION CARD */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-white/5 flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-amber-600 dark:text-amber-400 border border-slate-200 dark:border-white/10 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">{t.locationLabel}</span>
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono-code">
                  {isAr ? PERSONAL_INFO.locationArabic : PERSONAL_INFO.location}{' '}
                  <span className="font-arabic font-normal text-slate-500 dark:text-slate-400">
                    ({isAr ? PERSONAL_INFO.location : PERSONAL_INFO.locationArabic})
                  </span>
                </p>
              </div>
            </div>

            {/* QUICK DOWNLOAD CV BANNER */}
            <div className="p-5 rounded-2xl glass-card border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{t.executiveResumeBadge}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.executiveResumeDesc}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={onDownloadCV}
                  className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs text-amber-800 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/50 flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all active:scale-95 uppercase tracking-wider"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.downloadA4}</span>
                </button>
                <a
                  href={PERSONAL_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-3 rounded-xl font-semibold text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.whatsappLabel}</span>
                </a>
              </div>
            </div>

          </div>

          {/* RIGHT: INTERACTIVE MESSAGE COMPOSER (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-white/5 relative">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-mono-code">
                  {t.inquiryTitle}
                </h3>
              </div>

              <form onSubmit={handleSendMessage} className="space-y-4">
                {/* Honeypot (hidden from humans, bots fill it) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-company">Company</label>
                  <input
                    id="contact-company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono-code text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 focus:border-amber-500/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono-code text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.yourEmailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.yourEmailPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 focus:border-amber-500/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-mono-code text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.subjectLabel}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.subjectPlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 focus:border-amber-500/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono-code text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 focus:border-amber-500/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none transition-colors resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs font-mono-code text-slate-500 dark:text-slate-500">
                    {isAr ? `يُرسل مباشرة إلى ${PERSONAL_INFO.email}` : `Sends directly to ${PERSONAL_INFO.email}`}
                  </span>
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-sky-500 hover:from-amber-400 hover:to-sky-400 flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    {status === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{status === 'sending' ? t.sendingBtn : t.sendBtn}</span>
                  </button>
                </div>

                <div aria-live="polite">
                  {status === 'sent' && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-mono-code flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                      <span>{t.successSent}</span>
                    </div>
                  )}
                  {status === 'fallback' && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-mono-code flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                      <span>{t.successMsg}</span>
                    </div>
                  )}
                  {status === 'error' && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-mono-code flex items-center gap-2">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>{t.errorMsg}</span>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
