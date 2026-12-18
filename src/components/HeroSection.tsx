import React, { useState } from 'react';
import { 
  PERSONAL_INFO 
} from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/translations';
import { 
  Download, 
  Terminal, 
  Cpu, 
  Code2, 
  Award, 
  GraduationCap, 
  MapPin, 
  Mail, 
  Phone, 
  Instagram, 
  CheckCircle, 
  ArrowRight,
  ExternalLink,
  Bot,
  Github,
  Boxes,
  Rotate3d
} from 'lucide-react';
import { motion } from 'motion/react';
import { PointCloudPortrait } from './PointCloudPortrait';

interface HeroSectionProps {
  language: Language;
  onDownloadCV: () => void;
  onOpenCVModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ language, onDownloadCV, onOpenCVModal }) => {
  const t = TRANSLATIONS[language].hero;
  const isAr = language === 'ar';
  const [pointCount, setPointCount] = useState(0);

  const capabilities = [
    {
      label: isAr ? "الروبوت والأنظمة الذكية وإنترنت الأشياء" : "Robotics & IoT Core",
      value: 95,
      icon: <Cpu className="w-3.5 h-3.5" />,
      accent: "text-sky-300",
      bar: "from-sky-400 to-emerald-400",
      sub: "Arduino • ESP32 • Raspberry Pi • Node-RED • PID",
    },
    {
      label: isAr ? "تطوير البرمجيات والمنصات السحابية" : "Full-Stack Architecture",
      value: 94,
      icon: <Code2 className="w-3.5 h-3.5" />,
      accent: "text-amber-300",
      bar: "from-amber-400 to-sky-400",
      sub: "Next.js 19 • NestJS • TypeScript • PostgreSQL • Docker",
    },
    {
      label: isAr ? "الويب ثلاثي الأبعاد والحركة الإبداعية" : "3D Web & Creative Motion",
      value: 93,
      icon: <Boxes className="w-3.5 h-3.5" />,
      accent: "text-cyan-300",
      bar: "from-cyan-400 via-purple-400 to-amber-300",
      sub: "Canvas 3D · Point Clouds • Three.js / WebGL • Motion",
    },
    {
      label: isAr ? "التصميم الميكانيكي ثلاثي الأبعاد والتحليل الحركي" : "CAD & SolidWorks 3D",
      value: 90,
      icon: <Bot className="w-3.5 h-3.5" />,
      accent: "text-emerald-300",
      bar: "from-emerald-400 to-teal-300",
      sub: isAr
        ? "النمذجة الميكانيكية • التجميع 3D • التحليل الحركي"
        : "Mechanical Modeling • 3D Assembly • Kinematics",
    },
  ];

  return (
    <section id="hero" className="relative pt-8 pb-16 lg:pt-14 lg:pb-20 overflow-hidden">
      {/* Background Cyber Orbs & Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-cyan-500/15 via-emerald-500/10 to-amber-500/10 blur-[120px] pointer-events-none -z-10 rounded-full" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-cyan-500/10 blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-500/15 blur-[110px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 lg:gap-x-12 gap-y-8 items-start">
          
          {/* LEFT COLUMN WRAPPER — contents on mobile so the 3D portrait can slot after the intro */}
          <div className="contents lg:col-span-7 lg:flex lg:flex-col lg:gap-6">
          {/* INTRO & BIO */}
          <div className="order-1 space-y-6">
            {/* STATUS BADGE & STAT PILLS */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap items-center gap-2"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 backdrop-blur-md shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span className="font-mono-code">{t.availableBadge}</span>
              </div>
              <span className="stat-pill text-slate-700 dark:text-slate-300 font-semibold">React 19</span>
              <span className="stat-pill text-slate-700 dark:text-slate-300 font-semibold">Next.js</span>
              <span className="stat-pill text-slate-700 dark:text-slate-300 font-semibold">C++ & IoT</span>
              <span className="stat-pill text-slate-700 dark:text-slate-300 font-semibold">SolidWorks CAD</span>
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-mono-code">
                <Boxes className="w-3 h-3" /> 3D Web & Motion
              </span>
            </motion.div>

            {/* MAIN HEADINGS */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-2"
            >
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white font-mono-code">
                  {isAr ? PERSONAL_INFO.nameArabic : PERSONAL_INFO.name}
                </h1>
                <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-arabic">
                  ({isAr ? PERSONAL_INFO.name : PERSONAL_INFO.nameArabic})
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-bold neon-text-amber tracking-tight">
                {isAr ? PERSONAL_INFO.roleArabic : PERSONAL_INFO.role}
              </p>
            </motion.div>

            {/* BIO SUMMARY */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl font-normal"
            >
              {isAr ? PERSONAL_INFO.shortProfileAr : PERSONAL_INFO.shortProfile}
            </motion.p>

            {/* TAMOURA LIVE PLATFORM BANNER CHIP */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
            >
              <a
                href={PERSONAL_INFO.tamooraUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-700 dark:text-sky-300 font-semibold text-xs transition-all group shadow-xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t.visitTamoora}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </motion.div>

          </div>

          {/* CONTACT, ACTIONS & STATS */}
          <div className="order-3 space-y-6">
            {/* QUICK CONTACT CHIPS */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="flex flex-wrap items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300"
            >
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 shadow-xs">
                <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                <span>{isAr ? PERSONAL_INFO.locationArabic : PERSONAL_INFO.location}</span>
              </div>
              <a 
                href={`mailto:${PERSONAL_INFO.email}`} 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 text-slate-800 dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors shadow-xs"
              >
                <Mail className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                <span>{PERSONAL_INFO.email}</span>
              </a>
              <a 
                href={`tel:${PERSONAL_INFO.phone}`} 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 text-slate-800 dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors font-mono-code shadow-xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span dir="ltr">{PERSONAL_INFO.phone}</span>
              </a>
              <a 
                href={PERSONAL_INFO.instagramUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 text-slate-800 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-300 transition-colors shadow-xs"
              >
                <Instagram className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>@{PERSONAL_INFO.instagram}</span>
              </a>
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 text-slate-800 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 transition-colors shadow-xs font-mono-code"
              >
                <Github className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>GitHub</span>
              </a>
            </motion.div>

            {/* ACTION BUTTONS */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <button
                onClick={onDownloadCV}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm text-amber-800 dark:text-amber-400 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/50 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="uppercase tracking-wider">{t.downloadCV}</span>
              </button>

              <button
                onClick={onOpenCVModal}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-slate-800 dark:text-slate-200 bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700/80 hover:border-amber-500/40 active:scale-95 transition-all cursor-pointer shadow-xs"
              >
                <span>{t.previewA4}</span>
                <ArrowRight className={`w-4 h-4 text-amber-600 dark:text-amber-400 ${isAr ? 'rotate-180' : ''}`} />
              </button>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 hover:border-sky-500/50 transition-all shadow-xs"
              >
                <Mail className="w-4 h-4" />
                <span>{t.contactMe}</span>
              </a>
            </motion.div>

            {/* HIGHLIGHT STATS TILES */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4"
            >
              {PERSONAL_INFO.stats.map((stat, i) => (
                <div key={i} className="glass-card rounded-xl p-3.5 border border-slate-200 dark:border-white/5 hover:border-amber-500/40 transition-all">
                  <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono-code">
                    <span dir="ltr" className="inline-block">{stat.value}</span>
                  </div>
                  <div className="text-xs font-bold neon-text-amber mt-0.5">{isAr ? stat.labelAr : stat.label}</div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">{isAr ? stat.detailAr : stat.detail}</div>
                </div>
              ))}
            </motion.div>
          </div>
          </div>

          {/* RIGHT: HOLOGRAPHIC 3D POINT-CLOUD PORTRAIT (5 Cols) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="order-2 lg:order-none lg:col-span-5"
          >
            <div className="relative rounded-3xl bg-gradient-to-br from-amber-500/70 via-sky-500/40 to-emerald-500/60 p-[1.5px] shadow-2xl shadow-sky-500/10">
              <div className="relative overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-[#060b1a] text-slate-100">

                {/* HUD TOP BAR */}
                <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2 font-mono-code text-[10px] font-semibold tracking-[0.16em] text-cyan-300">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-70"></span>
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300"></span>
                    </span>
                    <span className="truncate">{t.holoLive}</span>
                  </div>
                  <span className="shrink-0 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono-code text-[10px] font-bold text-amber-300">
                    {pointCount > 0 ? `${(pointCount / 1000).toFixed(1)}K ${t.holoPoints}` : t.holoScanning}
                  </span>
                </div>

                {/* 3D POINT-CLOUD STAGE */}
                <div className="relative mx-3 sm:mx-4">
                  <div className="relative aspect-[4/5] w-full">
                    <PointCloudPortrait
                      src={PERSONAL_INFO.avatarUrl}
                      alt={isAr ? `صورة ${PERSONAL_INFO.nameArabic}` : `Portrait of ${PERSONAL_INFO.name}`}
                      ariaLabel={t.cloudAria}
                      loadingLabel={t.renderingCloud}
                      onReady={setPointCount}
                    />

                    {/* Floating HUD metric chips */}
                    <div dir="ltr" className="holo-float pointer-events-none absolute top-5 left-5 z-20 rounded-xl border border-cyan-300/25 bg-[#050914]/75 px-3 py-1.5 font-mono-code text-[10px] backdrop-blur-md shadow-lg shadow-cyan-500/10">
                      <div className="uppercase tracking-[0.18em] text-cyan-300/80">GPA</div>
                      <div className="text-base font-bold leading-tight text-white">90%</div>
                    </div>
                    <div dir="ltr" className="holo-float-delayed pointer-events-none absolute top-5 right-5 z-20 rounded-xl border border-amber-300/25 bg-[#050914]/75 px-3 py-1.5 text-right font-mono-code text-[10px] backdrop-blur-md shadow-lg shadow-amber-500/10">
                      <div className="uppercase tracking-[0.18em] text-amber-300/80">EXP</div>
                      <div className="text-base font-bold leading-tight text-white">3+ YRS</div>
                    </div>

                    {/* Drag hint */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050914]/75 px-3 py-1.5 font-mono-code text-[10px] text-slate-300 backdrop-blur-md">
                        <Rotate3d className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                        <span>{t.dragHint}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* NAME PLATE */}
                <div className="flex items-center gap-3 px-4 pt-4 pb-4 sm:px-5">
                  <div className="relative w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-amber-500 via-sky-500 to-emerald-500 p-[2px] shadow-lg shadow-amber-500/20">
                    <img
                      src={PERSONAL_INFO.avatarUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top rounded-[14px] bg-slate-900"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/hasan_profile.jpg';
                      }}
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#060b1a] flex items-center justify-center shadow" title="Available for Projects & Research">
                      <CheckCircle className="w-2.5 h-2.5 text-white" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-base font-bold text-white font-mono-code truncate">{isAr ? PERSONAL_INFO.nameArabic : PERSONAL_INFO.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 font-arabic">
                        {isAr ? PERSONAL_INFO.name : PERSONAL_INFO.nameArabic}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold mt-0.5 truncate text-amber-300">
                      {isAr ? PERSONAL_INFO.roleArabic : PERSONAL_INFO.role}
                    </p>
                    <p className="text-[10px] text-slate-300 mt-1 flex items-center gap-1.5 font-mono-code">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                      <span className="truncate">{isAr ? "هندسة الروبوت والأنظمة الذكية • 90%" : "Robotics & Intelligent Systems • 90% GPA"}</span>
                    </p>
                  </div>
                </div>

                {/* CORE CAPABILITY MATRIX */}
                <div className="mx-4 border-t border-white/10 py-4 sm:mx-5">
                  <div className="mb-3 flex items-center justify-between font-mono-code text-[10px] uppercase tracking-wider text-slate-400">
                    <span className="flex items-center gap-1.5"><Cpu className="w-3 h-3 text-cyan-300" />{t.capabilitiesTitle}</span>
                    <span className="flex items-center gap-1 text-emerald-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />{isAr ? "متصل" : "ONLINE"}</span>
                  </div>
                  <div className="space-y-3 font-mono-code text-[11px]">
                    {capabilities.map((cap) => (
                      <div key={cap.label}>
                        <div className="flex justify-between items-center gap-2 mb-1 font-semibold">
                          <span className={`flex items-center gap-1.5 ${cap.accent}`}>
                            {cap.icon} {cap.label}
                          </span>
                          <span className={`font-bold shrink-0 ${cap.accent}`}>{cap.value}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/5">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${cap.value}%` }}
                            transition={{ duration: 0.9, delay: 0.5 }}
                            className={`h-full bg-gradient-to-r ${cap.bar} rounded-full`}
                          />
                        </div>
                        <p className="text-[9.5px] text-slate-400 mt-1 truncate">{cap.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CREDENTIALS + EXECUTE */}
                <div className="mx-4 border-t border-white/10 py-4 sm:mx-5">
                  <div className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.credentialsTitle}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg p-2 border border-emerald-500/25 bg-emerald-500/10 text-emerald-200 text-[10px]">
                      <CheckCircle className="w-3 h-3 shrink-0 text-emerald-400" />
                      <span>{isAr ? "هندسة الروبوت والأنظمة الذكية • معدل 90%" : "Robotics Engineering • 90% GPA"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg p-2 border border-emerald-500/25 bg-emerald-500/10 text-emerald-200 text-[10px]">
                      <CheckCircle className="w-3 h-3 shrink-0 text-emerald-400" />
                      <span>{isAr ? "خريج المركز الوطني للمتميزين (NCD)" : "National Centre for the Distinguished (NCD)"}</span>
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono-code text-[10px] text-slate-400">
                    <span dir="ltr" className="flex items-center gap-1 text-slate-300 truncate">
                      <Terminal className="w-3 h-3 shrink-0 text-cyan-300" /> $ print --mode=single-page-a4
                    </span>
                    <button 
                      onClick={onDownloadCV}
                      className="text-amber-300 hover:text-amber-200 text-[10px] bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/40 cursor-pointer font-bold transition-all shrink-0"
                    >
                      {isAr ? "تنفيذ" : "EXECUTE"}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

