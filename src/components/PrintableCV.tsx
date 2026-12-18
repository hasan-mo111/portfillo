import React from 'react';
import { 
  PERSONAL_INFO, 
  EDUCATION_LIST, 
  EXPERIENCE_LIST, 
  PROJECTS_LIST, 
  SKILL_CATEGORIES 
} from '../data/portfolioData';
import { Language } from '../data/translations';
import { Mail, Phone, MapPin, Instagram, Award, GraduationCap, Briefcase, Cpu, Code2, Github } from 'lucide-react';

interface CVSheetProps {
  language: Language;
}

export const CVSheet: React.FC<CVSheetProps> = ({ language }) => {
  const isAr = language === 'ar';
  const tr = {
    profile: isAr ? 'الملخص التنفيذي' : 'Executive Profile',
    experience: isAr ? 'الخبرات المهنية' : 'Professional Experience',
    projects: isAr ? 'أبرز المشاريع الهندسية والبرمجية' : 'Key Engineering & Software Projects',
    education: isAr ? 'التعليم الأكاديمي' : 'Education & Academics',
    skills: isAr ? 'المهارات التقنية' : 'Technical Skills',
    awards: isAr ? 'الشهادات والأبحاث' : 'Certifications & Research',
    tech: isAr ? 'التقنيات' : 'Tech',
    programming: isAr ? 'البرمجة:' : 'Programming:',
    hardware: isAr ? 'العتاد وإنترنت الأشياء:' : 'Hardware & IoT:',
    cad: isAr ? 'التصميم والنمذجة الميكانيكية:' : 'CAD & Mechanical:',
    soft: isAr ? 'المهارات الشخصية:' : 'Core Soft Skills:',
    programmingList: isAr
      ? 'Python، C++، JavaScript (TypeScript)، Next.js (React 19)، NestJS، PHP، HTML5/CSS3.'
      : 'Python, C++, JavaScript (TypeScript), Next.js (React 19), NestJS, PHP, HTML5/CSS3.',
    hardwareList: isAr
      ? 'Arduino IDE، ESP32/ESP8266، Raspberry Pi، Node-RED (MQTT)، الحساسات والمشغلات.'
      : 'Arduino IDE, ESP32/ESP8266, Raspberry Pi, Node-RED (MQTT), Sensors & Actuators.',
    cadList: isAr
      ? 'SolidWorks (النمذجة ثلاثية الأبعاد والتجميعات الحركية)، النماذج الأولية.'
      : 'SolidWorks (3D Modeling & Kinematic Assembly), Prototyping.',
    softList: isAr
      ? 'حل المشكلات الخوارزمية، القيادة التقنية، التدريب، التواصل الفعّال.'
      : 'Algorithmic Problem Solving, Technical Leadership, Mentorship, Effective Communication.',
    award1Title: isAr ? 'جائزتا تميز في التدريب:' : '2x Training Excellence Awards:',
    award1Body: isAr ? 'الجمعية السورية للمعلوماتية ومعهد أوميغا.' : 'Syrian Computer Society (SCS) & Omega Institute.',
    award2Title: isAr ? 'بحث: تعلم الآلة وتحليل المشاعر (2024):' : 'Research: ML & Sentiment Analysis (2024):',
    award2Body: isAr ? 'استخراج المشاعر من النصوص عبر تصنيف NLP.' : 'Text emotion extraction via NLP classification.',
    award3Title: isAr ? 'بحث: النمذجة الكمومية (2025):' : 'Research: Quantum Modeling (2025):',
    award3Body: isAr ? 'محاكاة نظرية للحالات الكمومية والمنطق التنبؤي.' : 'Theoretical quantum state simulations & predictive logic.',
    footerCv: isAr ? 'حسن محمد • السيرة الذاتية الرسمية' : 'Hasan Mohamad • Official CV',
    footerVerify: isAr ? 'التحقق: github.com/hasan-mo111' : 'Live Verification: github.com/hasan-mo111',
    updated: isAr ? 'تحديث 2026' : 'Updated 2026',
    locationLabel: isAr ? PERSONAL_INFO.locationArabic : PERSONAL_INFO.location,
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="text-black bg-white font-sans text-[9pt] leading-tight">
      {/* EXECUTIVE HEADER WITH PHOTO */}
      <div className="border-b-2 border-black pb-1.5 mb-1.5 flex justify-between items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg border border-gray-400 p-0.5 shrink-0 overflow-hidden bg-gray-100">
            <img
              src={PERSONAL_INFO.avatarUrl}
              alt={PERSONAL_INFO.name}
              className="w-full h-full object-cover object-top rounded-md"
            />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-xl font-bold tracking-tight text-black uppercase font-mono-code">
                {isAr ? PERSONAL_INFO.nameArabic : PERSONAL_INFO.name}
              </h1>
              <span className={`${isAr ? 'text-xs font-sans' : 'text-sm font-semibold text-gray-700 font-arabic'}`}>
                ({isAr ? PERSONAL_INFO.name : PERSONAL_INFO.nameArabic})
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-black mt-0.5">
              {isAr ? PERSONAL_INFO.roleArabic : PERSONAL_INFO.role}{' '}
              <span className="font-normal text-gray-600">| {isAr ? 'الأنظمة الذكية وهندسة الويب' : 'Intelligent Systems & Web Architecture'}</span>
            </p>
          </div>
        </div>

        <div className="text-end text-[8pt] text-gray-800 space-y-0.5 shrink-0">
          <div className="flex items-center justify-end gap-1">
            <Mail className="w-2.5 h-2.5 text-black inline" />
            <span dir="ltr">{PERSONAL_INFO.email}</span>
          </div>
          <div className="flex items-center justify-end gap-1">
            <Phone className="w-2.5 h-2.5 text-black inline" />
            <span dir="ltr">{PERSONAL_INFO.phone}</span>
          </div>
          <div className="flex items-center justify-end gap-1 flex-wrap">
            <MapPin className="w-2.5 h-2.5 text-black inline" />
            <span>{tr.locationLabel}</span>
            <span className="mx-1">•</span>
            <Github className="w-2.5 h-2.5 text-black inline" />
            <span dir="ltr">github.com/{PERSONAL_INFO.github}</span>
          </div>
          <div className="flex items-center justify-end gap-1">
            <Instagram className="w-2.5 h-2.5 text-black inline" />
            <span dir="ltr">@{PERSONAL_INFO.instagram}</span>
          </div>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="mb-1.5">
        <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1 flex items-center gap-1">
          <span>{tr.profile}</span>
        </h2>
        <p className="text-[8.5pt] text-gray-900 leading-snug text-justify">
          {isAr ? PERSONAL_INFO.shortProfileAr : PERSONAL_INFO.shortProfile}
        </p>
      </div>

      {/* 2-COLUMN MAIN CONTENT FOR MAXIMUM A4 EFFICIENCY */}
      <div className="grid grid-cols-12 gap-3">
        {/* COLUMN 1: Experience & Key Projects (7 Cols) */}
        <div className="col-span-7 space-y-1.5">
          <section className="avoid-break">
            <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1.5 flex items-center gap-1">
              <Briefcase className="w-3 h-3 text-black" />
              <span>{tr.experience}</span>
            </h2>

            <div className="space-y-1.5">
              {EXPERIENCE_LIST.map((exp) => (
                <div key={exp.id} className="avoid-break">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-bold text-[9pt] text-black">{isAr ? exp.roleAr : exp.role}</span>
                    <span className="text-[7.5pt] font-medium text-gray-700 shrink-0">{isAr ? exp.periodAr : exp.period}</span>
                  </div>
                  <div className="text-[8pt] font-semibold text-gray-800 flex justify-between gap-2">
                    <span>{isAr ? exp.companyAr : exp.company}</span>
                    <span className="text-[7.5pt] text-gray-600 shrink-0">{isAr ? exp.locationAr : exp.location}</span>
                  </div>
                  <ul className="list-disc list-outside ms-3.5 mt-0.5 space-y-0.5 text-[8pt] text-gray-900">
                    {(isAr ? exp.highlightsAr : exp.highlights).map((item, idx) => (
                      <li key={idx} className="leading-snug">{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="avoid-break">
            <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1.5 flex items-center gap-1">
              <Cpu className="w-3 h-3 text-black" />
              <span>{tr.projects}</span>
            </h2>

            <div className="space-y-1">
              {PROJECTS_LIST.slice(0, 5).map((proj) => (
                <div key={proj.id} className="avoid-break">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-bold text-[8.5pt] text-black">
                      {isAr ? proj.titleAr : proj.title}{' '}
                      <span className="font-normal text-gray-600 text-[7.5pt]">
                        ({isAr ? proj.typeAr : proj.type})
                      </span>
                    </span>
                    <span className="text-[7.5pt] font-medium text-gray-600 shrink-0">{proj.year}</span>
                  </div>
                  <p className="text-[8pt] text-gray-900 leading-snug line-clamp-2">
                    {isAr ? proj.descriptionAr : proj.description}
                  </p>
                  <p className="text-[7.5pt] text-gray-700 font-mono-code mt-0.5">
                    <span className="font-semibold text-black">{tr.tech}:</span> {proj.techStack.join(' • ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* COLUMN 2: Education, Skills, Honors (5 Cols) */}
        <div className="col-span-5 space-y-1.5">
          <section className="avoid-break">
            <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1.5 flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-black" />
              <span>{tr.education}</span>
            </h2>

            <div className="space-y-1.5">
              {EDUCATION_LIST.map((edu) => (
                <div key={edu.id} className="avoid-break">
                  <div className="font-bold text-[8.5pt] text-black leading-tight">
                    {isAr ? edu.degreeAr : edu.degree}
                  </div>
                  <div className="text-[7.5pt] text-gray-800 font-semibold">
                    {isAr ? edu.institutionAr : edu.institution}
                  </div>
                  <div className="flex justify-between items-center text-[7.5pt] text-gray-700 mt-0.5 gap-1">
                    <span className="font-bold text-black bg-gray-100 px-1 py-0.2 rounded border border-gray-300">
                      {isAr ? edu.gradeAr : edu.grade}
                    </span>
                    <span>{isAr ? edu.periodAr : edu.period}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="avoid-break">
            <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1.5 flex items-center gap-1">
              <Code2 className="w-3 h-3 text-black" />
              <span>{tr.skills}</span>
            </h2>

            <div className="space-y-1.5 text-[8pt]">
              <div>
                <span className="font-bold text-black block">{tr.programming}</span>
                <p className="text-gray-900 leading-snug">{tr.programmingList}</p>
              </div>
              <div>
                <span className="font-bold text-black block">{tr.hardware}</span>
                <p className="text-gray-900 leading-snug">{tr.hardwareList}</p>
              </div>
              <div>
                <span className="font-bold text-black block">{tr.cad}</span>
                <p className="text-gray-900 leading-snug">{tr.cadList}</p>
              </div>
              <div>
                <span className="font-bold text-black block">{tr.soft}</span>
                <p className="text-gray-900 leading-snug">{tr.softList}</p>
              </div>
            </div>
          </section>

          <section className="avoid-break">
            <h2 className="text-[9.5pt] font-bold uppercase tracking-wider text-black border-b border-gray-400 pb-0.5 mb-1.5 flex items-center gap-1">
              <Award className="w-3 h-3 text-black" />
              <span>{tr.awards}</span>
            </h2>

            <div className="space-y-1 text-[8pt] text-gray-900">
              <div className="border-s-2 border-black ps-1.5">
                <span className="font-semibold text-black">{tr.award1Title}</span>
                <p className="text-[7.5pt] text-gray-700">{tr.award1Body}</p>
              </div>
              <div className="border-s-2 border-black ps-1.5">
                <span className="font-semibold text-black">{tr.award2Title}</span>
                <p className="text-[7.5pt] text-gray-700">{tr.award2Body}</p>
              </div>
              <div className="border-s-2 border-black ps-1.5">
                <span className="font-semibold text-black">{tr.award3Title}</span>
                <p className="text-[7.5pt] text-gray-700">{tr.award3Body}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* FOOTER NOTE */}
      <div className="mt-1.5 pt-1 border-t border-gray-300 text-center text-[7pt] text-gray-500 flex justify-between items-center">
        <span>{tr.footerCv}</span>
        <span>{tr.footerVerify}</span>
        <span>{tr.updated}</span>
      </div>
    </div>
  );
};

interface PrintableCVProps {
  language?: Language;
}

export const PrintableCV: React.FC<PrintableCVProps> = ({ language = 'en' }) => {
  return (
    <div id="printable-cv" className="print-only-container text-black bg-white">
      <CVSheet language={language} />
    </div>
  );
};
