import React from 'react';
import { SKILL_CATEGORIES, SkillCategory } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/translations';
import { Terminal, Cpu, Wrench, Award, Sparkles, Boxes, CheckCircle } from 'lucide-react';
// 3D & immersive category is highlighted as the flagship skills card
import { motion } from 'motion/react';

interface SkillsSectionProps {
  language: Language;
}

const CUBE_FACES = [
  'translateZ(48px)',
  'rotateY(180deg) translateZ(48px)',
  'rotateY(90deg) translateZ(48px)',
  'rotateY(-90deg) translateZ(48px)',
  'rotateX(90deg) translateZ(48px)',
  'rotateX(-90deg) translateZ(48px)',
];

const getCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case 'Terminal':
      return <Terminal className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
    case 'Cpu':
      return <Cpu className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
    case 'Wrench':
      return <Wrench className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
    case 'Award':
      return <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
    case 'Boxes':
      return <Boxes className="w-5 h-5 text-cyan-300" />;
    default:
      return <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
  }
};

const FeaturedCategoryCard: React.FC<{ category: SkillCategory; isAr: boolean }> = ({
  category,
  isAr,
}) => {
  const t = TRANSLATIONS[isAr ? 'ar' : 'en'].skills;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="relative mb-6 overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#060b1a] p-6 text-white shadow-2xl shadow-cyan-500/10 sm:p-8"
    >
      {/* Ambient aurora glows */}
      <div className="pointer-events-none absolute -top-28 -right-20 h-72 w-72 rounded-full bg-cyan-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="holo-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="holo-shine pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        {/* Left: title + spinning 3D wireframe cube */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-md border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono-code text-[11px] tracking-wider text-cyan-300">
            <Boxes className="h-3.5 w-3.5" />
            <span>3D / WEBGL / MOTION</span>
          </div>
          <h3 className="mt-3 font-mono-code text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {isAr ? category.titleAr : category.title}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
            {isAr
              ? 'بناء واجهات وتجارب ويب ثلاثية الأبعاد غامرة: سحابات نقطية فورية، مؤثرات بصرية، وحركة دقيقة تمنح الموقع بصمة لا تُنسى.'
              : 'Engineering immersive 3D web experiences: real-time point clouds, generative visual effects, and cinematic motion that give every interface a signature presence.'}
          </p>

          <div className="mt-6 flex items-center gap-5">
            <div className="cube-scene flex h-28 w-28 shrink-0 items-center justify-center" aria-hidden="true">
              <div className="cube-spin h-24 w-24">
                {CUBE_FACES.map((transform, i) => (
                  <span key={i} className="cube-face rounded-sm" style={{ transform }} />
                ))}
              </div>
            </div>
            <div className="space-y-2 font-mono-code text-[11px] text-slate-300">
              <p className="flex items-center gap-2">
                <CheckCircle className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                <span>{isAr ? 'سحابة نقاط تفاعلية بزمن حقيقي' : 'Real-time interactive point cloud'}</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>{isAr ? 'مؤثرات إضاءة وجزيئات إضافية' : 'Additive glow & particle systems'}</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span>{isAr ? 'أداء 60fps واحترام تقليل الحركة' : '60fps target + reduced-motion aware'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right: skill bars */}
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {category.skills.map((skill, sIdx) => (
            <div key={skill.name} className={`space-y-1.5 ${sIdx === 0 ? 'sm:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2 font-mono-code text-xs">
                <span className="font-semibold text-white">{skill.name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  {skill.tag && (
                    <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300 sm:inline">
                      {isAr ? skill.tagAr || skill.tag : skill.tag}
                    </span>
                  )}
                  <span className="font-bold text-cyan-300">{skill.level}%</span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full border border-white/5 bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${skill.level}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.15 + sIdx * 0.06 }}
                  className={`h-full rounded-full ${
                    sIdx % 3 === 0
                      ? 'bg-gradient-to-r from-cyan-400 to-sky-300'
                      : sIdx % 3 === 1
                        ? 'bg-gradient-to-r from-amber-400 to-orange-300'
                        : 'bg-gradient-to-r from-emerald-400 to-teal-300'
                  }`}
                />
              </div>
              {skill.tag && (
                <p className="font-mono-code text-[10px] text-slate-400 sm:hidden">
                  {isAr ? skill.tagAr || skill.tag : skill.tag}
                </p>
              )}
            </div>
          ))}
          <div className="sm:col-span-2 flex items-center justify-between border-t border-white/10 pt-3 font-mono-code text-[10px] uppercase tracking-wider text-slate-400">
            <span>{t.proficiencies}</span>
            <span className="text-cyan-300/80">{category.skills.length} × 3D / MOTION</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const SkillsSection: React.FC<SkillsSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language].skills;
  const isAr = language === 'ar';
  const featuredCategories = SKILL_CATEGORIES.filter((c) => c.featured);
  const regularCategories = SKILL_CATEGORIES.filter((c) => !c.featured);

  return (
    <section id="skills" className="relative border-t border-slate-200 py-16 dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADER */}
        <div className="mb-12">
          <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-1 font-mono-code text-xs text-amber-700 dark:text-amber-400">
            <Terminal className="h-3.5 w-3.5" />
            <span>{t.badge}</span>
          </div>
          <h2 className="font-mono-code text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* FEATURED 3D / IMMERSIVE CATEGORY */}
        {featuredCategories.map((category) => (
          <FeaturedCategoryCard key={category.title} category={category} isAr={isAr} />
        ))}

        {/* SKILLS CARDS GRID */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {regularCategories.map((category, idx) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="glass-card glass-card-hover rounded-2xl border border-slate-200 p-6 hover:border-amber-500/30 dark:border-white/5 sm:p-7"
            >
              {/* CATEGORY HEADER */}
              <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
                <div className="rounded-xl border border-slate-200 bg-slate-100 p-2.5 dark:border-white/10 dark:bg-white/5">
                  {getCategoryIcon(category.iconName)}
                </div>
                <div>
                  <h3 className="font-mono-code text-lg font-bold text-slate-900 dark:text-white">
                    {isAr ? category.titleAr : category.title}
                  </h3>
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {category.skills.length} {t.proficiencies}
                  </span>
                </div>
              </div>

              {/* SKILLS BARS & TAGS */}
              <div className="space-y-4">
                {category.skills.map((skill, sIdx) => (
                  <div key={sIdx} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 font-mono-code text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{skill.name}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        {skill.tag && (
                          <span className="stat-pill hidden text-slate-600 dark:text-slate-300 sm:inline">
                            {isAr ? skill.tagAr || skill.tag : skill.tag}
                          </span>
                        )}
                        <span className="font-bold text-amber-700 dark:text-amber-400">{skill.level}%</span>
                      </div>
                    </div>

                    {/* PROGRESS BAR */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-slate-200 bg-slate-200 dark:border-white/5 dark:bg-slate-800/80">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 + sIdx * 0.05 }}
                        className={`h-full rounded-full ${
                          category.color === 'sky'
                            ? 'bg-gradient-to-r from-amber-500 to-sky-400'
                            : category.color === 'emerald'
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : category.color === 'amber'
                                ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                                : 'bg-gradient-to-r from-purple-500 to-pink-400'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
