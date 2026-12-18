import React, { useState, useEffect } from 'react';
import { PROJECTS_LIST, ProjectItem, PERSONAL_INFO } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/translations';
import { 
  Cpu, 
  ExternalLink, 
  Calendar, 
  Sparkles, 
  CheckCircle, 
  X, 
  ChevronRight,
  Github,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProjectsGalleryProps {
  language: Language;
}

export const ProjectsGallery: React.FC<ProjectsGalleryProps> = ({ language }) => {
  const t = TRANSLATIONS[language].projects;
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'All' | 'Robotics & IoT' | 'Software'>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Close modal on Escape + lock background scroll
  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedProject]);

  const filteredProjects = PROJECTS_LIST.filter((proj) => {
    if (activeTab === 'All') return true;
    return proj.category === activeTab;
  });

  const getBadgeStyle = (category: string) => {
    if (category === 'Robotics & IoT') {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    }
    return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30';
  };

  const categoryLabel = (category: string) => {
    if (!isAr) return category;
    return category === 'Robotics & IoT' ? t.robotics : t.software;
  };

  const tabLabel = (tab: 'All' | 'Robotics & IoT' | 'Software') => {
    if (tab === 'All') return t.all;
    return categoryLabel(tab);
  };

  const projectText = (project: ProjectItem) => ({
    title: isAr && project.titleAr ? project.titleAr : project.title,
    subtitle: !isAr && project.titleAr ? project.titleAr : (!isAr ? '' : project.title),
    type: isAr && project.typeAr ? project.typeAr : project.type,
    description: isAr && project.descriptionAr ? project.descriptionAr : project.description,
    features: isAr && project.featuresAr?.length ? project.featuresAr : project.features,
    metric: isAr && project.highlightMetricAr ? project.highlightMetricAr : project.highlightMetric,
  });

  return (
    <section id="projects" className="py-16 border-t border-slate-200 dark:border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER & TABS */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-mono-code mb-2">
              <Cpu className="w-3.5 h-3.5" />
              <span>{t.badge}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white font-mono-code tracking-tight">
              {t.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              {t.subtitle}
            </p>
          </div>

          {/* CATEGORY FILTER TABS */}
          <div className="filter-tabs-wrapper flex flex-wrap items-center p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 self-start md:self-auto backdrop-blur-md">
            {(['All', 'Robotics & IoT', 'Software'] as const).map((tab) => {
              const count = tab === 'All' 
                ? PROJECTS_LIST.length 
                : PROJECTS_LIST.filter(p => p.category === tab).length;
              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={isActive}
                  className={`relative px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                    isActive 
                      ? 'text-slate-900 dark:text-white bg-white dark:bg-white/15 border border-slate-200 dark:border-white/20 shadow-sm dark:shadow-md backdrop-blur-md' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span>{tabLabel(tab)}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-slate-200 dark:bg-white/5 text-slate-500 dark:text-slate-400'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PROJECTS GRID */}
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const txt = projectText(project);
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${txt.title} — ${t.viewSpecs}`}
                  className="group rounded-2xl glass-card p-6 border border-slate-200 dark:border-white/5 hover:border-amber-500/40 glass-card-hover cursor-pointer flex flex-col justify-between relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {/* Glow bar on top of card */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/0 group-hover:via-amber-400/80 to-transparent transition-all duration-500" />

                  <div>
                    {/* CATEGORY & YEAR ROW */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-[11px] font-mono-code px-2.5 py-0.5 rounded border ${getBadgeStyle(project.category)}`}>
                        {categoryLabel(project.category)}
                      </span>
                      <span className="text-[11px] font-mono-code text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        {project.year}
                      </span>
                    </div>

                    {/* TITLE */}
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-mono-code group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors leading-snug">
                      {txt.title}
                    </h3>
                    {txt.subtitle && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-arabic mt-1">
                        {txt.subtitle}
                      </p>
                    )}

                    {/* TYPE PILL */}
                    <div className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400/90 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                      <span>{txt.type}</span>
                    </div>

                    {/* DESCRIPTION */}
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {txt.description}
                    </p>
                  </div>

                  {/* TECH TAGS & EXPAND BUTTON */}
                  <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.techStack.slice(0, 3).map((tech, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.techStack.length > 3 && (
                        <span className="text-[11px] font-mono-code px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10">
                          +{project.techStack.length - 3}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 group-hover:text-amber-800 dark:group-hover:text-amber-300">
                      <span className="flex items-center gap-1">
                        <span>{t.viewSpecs}</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                      </span>
                      {txt.metric && (
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono-code bg-emerald-500/10 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 text-end">
                          {txt.metric}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* GITHUB PROFILE CTA */}
        <div className="mt-10 flex justify-center">
          <a
            href={PERSONAL_INFO.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-amber-500/40 transition-all"
          >
            <Github className="w-4 h-4" />
            <span>{t.githubProfile}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>

        {/* PROJECT DETAILS MODAL */}
        <AnimatePresence>
          {selectedProject && (() => {
            const txt = projectText(selectedProject);
            return (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                onClick={() => setSelectedProject(null)}
                role="dialog"
                aria-modal="true"
                aria-label={txt.title}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-card rounded-2xl p-6 sm:p-8 border border-cyan-500/30 shadow-2xl relative"
                >
                  {/* CLOSE BUTTON */}
                  <button
                    onClick={() => setSelectedProject(null)}
                    aria-label={t.modalClose}
                    className="absolute top-4 end-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  {/* MODAL HEADER */}
                  <div className="flex flex-wrap items-center gap-2 mb-2 pe-10">
                    <span className={`text-xs font-mono-code px-2.5 py-0.5 rounded border ${getBadgeStyle(selectedProject.category)}`}>
                      {categoryLabel(selectedProject.category)}
                    </span>
                    <span className="text-xs font-mono-code text-slate-600 dark:text-slate-400">
                      {selectedProject.year} • {txt.type}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white font-mono-code">
                    {txt.title}
                  </h3>
                  {txt.subtitle && (
                    <p className="text-sm font-semibold text-sky-700 dark:text-cyan-400 font-arabic mt-0.5">
                      {txt.subtitle}
                    </p>
                  )}

                  {/* SUMMARY */}
                  <div className="mt-4 p-4 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {txt.description}
                  </div>

                  {/* ARCHITECTURAL HIGHLIGHTS */}
                  <div className="mt-6 space-y-3">
                    <h4 className="text-xs font-mono-code uppercase tracking-wider text-sky-700 dark:text-cyan-400 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.featuresTitle}</span>
                    </h4>
                    <div className="space-y-2">
                      {txt.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FULL TECH STACK */}
                  <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-mono-code uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                      {t.techTitle}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.techStack.map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-mono-code px-2.5 py-1 rounded-lg bg-sky-500/10 dark:bg-cyan-950/60 text-sky-700 dark:text-cyan-300 border border-sky-500/30 dark:border-cyan-500/30"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedProject.demoUrl && (
                        <a
                          href={selectedProject.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-sky-800 dark:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/40 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{t.liveDemo}</span>
                        </a>
                      )}
                      {selectedProject.githubUrl && (
                        <a
                          href={selectedProject.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all"
                        >
                          <Github className="w-4 h-4" />
                          <span>{t.sourceCode}</span>
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedProject(null)}
                      className="px-5 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      {t.modalClose}
                    </button>
                  </div>
                </motion.div>
              </div>
            );
          })()}
        </AnimatePresence>

      </div>
    </section>
  );
};
