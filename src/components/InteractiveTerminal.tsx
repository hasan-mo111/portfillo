import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, CornerDownLeft } from 'lucide-react';
import { PERSONAL_INFO, PROJECTS_LIST, EXPERIENCE_LIST, EDUCATION_LIST } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/translations';

interface InteractiveTerminalProps {
  language: Language;
  onPrintCV: () => void;
}

const QUICK_COMMANDS = ['help', 'about', 'skills', 'projects', 'experience', 'tamoura', 'robotics', 'github', 'print', 'contact', 'clear'];

const COMMAND_ALIASES: Record<string, string> = {
  'مساعدة': 'help',
  'حول': 'about',
  'نبذة': 'about',
  'مهارات': 'skills',
  'مشاريع': 'projects',
  'خبرات': 'experience',
  'تعليم': 'education',
  'طامورة': 'tamoura',
  'روبوت': 'robotics',
  'جيت هاب': 'github',
  'جيتهاب': 'github',
  'طباعة': 'print',
  'سيرة': 'cv',
  'تواصل': 'contact',
  'مسح': 'clear',
};

export const InteractiveTerminal: React.FC<InteractiveTerminalProps> = ({ language, onPrintCV }) => {
  const t = TRANSLATIONS[language].terminal;
  const isAr = language === 'ar';
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Array<{ command: string; output: React.ReactNode }>>([
    {
      command: 'sys.init --welcome',
      output: (
        <div className="space-y-1 text-slate-300">
          <p className="text-cyan-400 font-bold">========================================================</p>
          <p className="text-emerald-400 font-bold">{isAr ? "حسن محمد // هندسة الروبوت والبرمجيات الشاملة" : "HASAN MOHAMAD // INTELLIGENT SYSTEMS & FULL-STACK CORE"}</p>
          <p className="text-slate-400">{isAr ? "اكتب 'help' أو 'مساعدة' لرؤية الأوامر المتاحة." : "Type 'help' to see available commands or click quick prompts below."}</p>
          <p className="text-cyan-400 font-bold">========================================================</p>
        </div>
      )
    }
  ]);

  const bodyRef = useRef<HTMLDivElement>(null);

  const handleCommand = (cmdText: string) => {
    const raw = cmdText.trim();
    const cleanCmd = raw.toLowerCase();
    const canonical = COMMAND_ALIASES[raw] || cleanCmd;
    let response: React.ReactNode;

    switch (canonical) {
      case 'help':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? "الأوامر المتاحة:" : "Available System Commands:"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs" dir={isAr ? 'rtl' : 'ltr'}>
              {isAr ? (
                <>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">about</span> : نبذة وسيرة المهندس</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">skills</span> : المهارات والأدوات</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">projects</span> : قائمة المشاريع والأبحاث</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">experience</span> : الخبرات المهنية والتعليم</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">education</span> : الشهادة الجامعية و NCD</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">tamoura</span> : تفاصيل منصة طامورة</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">robotics</span> : أنظمة الروبوت وإنترنت الأشياء</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">github</span> : حساب GitHub والكود المصدري</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">print</span> / <span className="text-emerald-400 font-mono" dir="ltr">cv</span> : طباعة السيرة الذاتية A4</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">contact</span> : البريد، الهاتف، واتساب، الموقع</div>
                  <div><span className="text-emerald-400 font-mono" dir="ltr">clear</span> : مسح الشاشة</div>
                </>
              ) : (
                <>
                  <div><span className="text-emerald-400 font-mono">about</span> : Engineer biography &amp; profile</div>
                  <div><span className="text-emerald-400 font-mono">skills</span> : Hardware, software &amp; CAD toolkit</div>
                  <div><span className="text-emerald-400 font-mono">projects</span> : All {PROJECTS_LIST.length} engineering works</div>
                  <div><span className="text-emerald-400 font-mono">experience</span> : Tamoura Platform &amp; teaching</div>
                  <div><span className="text-emerald-400 font-mono">education</span> : Engineering degree &amp; NCD details</div>
                  <div><span className="text-emerald-400 font-mono">tamoura</span> : Deep dive into Fintech platform</div>
                  <div><span className="text-emerald-400 font-mono">robotics</span> : Hardware &amp; Arduino systems specs</div>
                  <div><span className="text-emerald-400 font-mono">github</span> : GitHub profile &amp; source code</div>
                  <div><span className="text-emerald-400 font-mono">print</span> / <span className="text-emerald-400 font-mono">cv</span> : Trigger A4 CV Print / PDF</div>
                  <div><span className="text-emerald-400 font-mono">contact</span> : Email, Phone, GitHub, Location</div>
                  <div><span className="text-emerald-400 font-mono">clear</span> : Clear terminal output buffer</div>
                </>
              )}
            </div>
          </div>
        );
        break;

      case 'about':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-cyan-300 font-bold">{isAr ? `${PERSONAL_INFO.nameArabic} (${PERSONAL_INFO.name})` : `${PERSONAL_INFO.name} (${PERSONAL_INFO.nameArabic})`}</p>
            <p className="text-emerald-400 font-semibold">{isAr ? PERSONAL_INFO.roleArabic : PERSONAL_INFO.role}</p>
            <p className="text-slate-300 mt-1">{isAr ? PERSONAL_INFO.shortProfileAr : PERSONAL_INFO.shortProfile}</p>
            <p className="text-slate-400 text-xs mt-1">📍 {isAr ? `الموقع: ${PERSONAL_INFO.locationArabic}` : `Location: ${PERSONAL_INFO.location}`} | 🎓 {isAr ? 'المعدل: 90% في هندسة الروبوت' : 'GPA: 90% in Robotics Engineering'}</p>
          </div>
        );
        break;

      case 'skills':
        response = (
          <div className="space-y-2 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? "الكفاءات الأساسية:" : "Verified Competencies:"}</p>
            <p>💻 <span className="text-sky-300 font-semibold">{isAr ? "البرمجة:" : "Programming:"}</span> Python, C++, JavaScript (TypeScript), Next.js 19, NestJS, PHP, HTML5/CSS3</p>
            <p>⚡ <span className="text-emerald-300 font-semibold">{isAr ? "العتاد وإنترنت الأشياء:" : "Hardware & IoT:"}</span> Arduino, ESP32/ESP8266, Raspberry Pi, Node-RED (MQTT), Sensors &amp; Actuators</p>
            <p>🛠️ <span className="text-amber-300 font-semibold">{isAr ? "التصميم الميكانيكي:" : "CAD & Mechanical:"}</span> SolidWorks (3D Modeling &amp; Kinematic Assemblies)</p>
            <p>🌟 <span className="text-purple-300 font-semibold">{isAr ? "القيادة:" : "Leadership:"}</span> {isAr ? "حل المشكلات الخوارزمية، القيادة التقنية، التدريب" : "Algorithmic Problem Solving, Technical Leadership, Mentorship"}</p>
          </div>
        );
        break;

      case 'projects':
        response = (
          <div className="space-y-1.5 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? `قائمة ${PROJECTS_LIST.length} مشروعاً مميزاً:` : `Catalog of ${PROJECTS_LIST.length} Featured Works:`}</p>
            {PROJECTS_LIST.map((p, idx) => (
              <div key={idx} className="text-xs">
                <span className="text-amber-400 font-semibold">{idx + 1}. {isAr ? p.titleAr : p.title}</span> [{isAr ? (p.category === 'Robotics & IoT' ? 'روبوت وإنترنت أشياء' : 'برمجيات') : p.category}] - {isAr ? p.typeAr : p.type} ({p.year})
              </div>
            ))}
          </div>
        );
        break;

      case 'experience':
        response = (
          <div className="space-y-2 text-slate-300">
            {EXPERIENCE_LIST.map((exp, idx) => {
              const role = isAr ? exp.roleAr : exp.role;
              const company = isAr ? exp.companyAr : exp.company;
              const period = isAr ? exp.periodAr : exp.period;
              const location = isAr ? exp.locationAr : exp.location;
              const highlights = isAr ? exp.highlightsAr : exp.highlights;
              return (
                <div key={idx} className={`border-s-2 border-cyan-500 ps-2 ${isAr ? 'text-right' : ''}`}>
                  <p className="text-cyan-300 font-bold">{role} @ {company}</p>
                  <p className="text-slate-400 text-xs">{period} | {location}</p>
                  <ul className="text-slate-300 text-xs mt-0.5 list-disc ps-4">
                    {highlights.map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        );
        break;

      case 'education':
        response = (
          <div className="space-y-2 text-slate-300">
            {EDUCATION_LIST.map((edu, idx) => (
              <div key={idx} className={`border-s-2 border-emerald-500 ps-2 ${isAr ? 'text-right' : ''}`}>
                <p className="text-emerald-300 font-bold">{isAr ? edu.degreeAr : edu.degree}</p>
                <p className="text-slate-400 text-xs">{isAr ? edu.institutionAr : edu.institution} • <span className="text-white font-bold">{isAr ? edu.gradeAr : edu.grade}</span></p>
              </div>
            ))}
          </div>
        );
        break;

      case 'tamoura':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? "منصة طامورة الاستثمارية (tamoora-sy.com):" : "Tamoura Platform (tamoora-sy.com):"}</p>
            <p className="text-xs text-slate-300">• Next.js (React 19) + NestJS (TypeScript) micro-architecture.</p>
            <p className="text-xs text-slate-300">• PostgreSQL, Redis caching, Docker containerization.</p>
            <p className="text-xs text-slate-300">• Digital contract signature canvas &amp; dual-factor OTP.</p>
            <p className="text-xs text-slate-300">• USDT OxaPay crypto checkout &amp; settlement webhooks.</p>
          </div>
        );
        break;

      case 'robotics':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-emerald-400 font-bold">{isAr ? "أنظمة الروبوت وإنترنت الأشياء:" : "Robotics & IoT Systems:"}</p>
            <p className="text-xs text-slate-300">🦾 <span className="text-white font-semibold">{isAr ? "الذراع الكروية:" : "Spherical Arm:"}</span> {isAr ? "ذراع 3-DOF، حيز عمل كروي مخصص، SolidWorks، Arduino." : "3-DOF manipulator, custom spherical workspace, SolidWorks CAD, Arduino."}</p>
            <p className="text-xs text-slate-300">🏠 <span className="text-white font-semibold">{isAr ? "المنزل الذكي:" : "Smart Future House:"}</span> {isAr ? "شبكة Raspberry Pi + ESP32/ESP8266 مع Node-RED و MQTT." : "Raspberry Pi + ESP32/ESP8266 mesh, Node-RED MQTT flow engine."}</p>
            <p className="text-xs text-slate-300">🚗 <span className="text-white font-semibold">{isAr ? "السيارة المستقلة:" : "Autonomous Car:"}</span> {isAr ? "تتبع خط PID دقيق مع تفادي العوائق بالموجات فوق الصوتية." : "Precision PID line tracker & ultrasonic collision bypass."}</p>
          </div>
        );
        break;

      case 'github':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? "حساب GitHub:" : "GitHub Profile:"}</p>
            <p className="text-xs">🐙 <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noreferrer" className="text-sky-300 underline">{PERSONAL_INFO.githubUrl}</a></p>
            <p className="text-xs text-slate-400">{isAr ? "ريبوهات: portfillo، namir، pickup، paper-trading-streaming-engine، والمزيد." : "Repos: portfillo, namir, pickup, paper-trading-streaming-engine & more."}</p>
          </div>
        );
        break;

      case 'print':
      case 'cv':
        onPrintCV();
        response = (
          <div className="text-emerald-400">
            {isAr ? "✓ جارٍ فتح نافذة طباعة السيرة الذاتية A4..." : "✓ Triggering Single-Page A4 Executive CV Print / PDF generation dialog..."}
          </div>
        );
        break;

      case 'contact':
        response = (
          <div className="space-y-1 text-slate-300">
            <p className="text-cyan-400 font-bold">{isAr ? "قنوات التواصل:" : "Contact Channels:"}</p>
            <p>📧 Email: <span className="text-white font-mono" dir="ltr">{PERSONAL_INFO.email}</span></p>
            <p>📞 Phone / WhatsApp: <span className="text-white font-mono" dir="ltr">{PERSONAL_INFO.phone}</span></p>
            <p>🐙 GitHub: <span className="text-white font-mono" dir="ltr">@{PERSONAL_INFO.github}</span></p>
            <p>📷 Instagram: <span className="text-white font-mono" dir="ltr">@{PERSONAL_INFO.instagram}</span></p>
            <p>📍 Location: <span className="text-white font-mono">{PERSONAL_INFO.location} ({PERSONAL_INFO.locationArabic})</span></p>
          </div>
        );
        break;

      case 'clear':
        setHistory([]);
        return;

      default:
        response = (
          <div className="text-rose-400">
            {isAr ? `أمر غير معروف: '${cmdText}'. اكتب ` : `Command not recognized: '${cmdText}'. Type `}
            <span className="text-amber-400 underline font-bold cursor-pointer" onClick={() => handleCommand('help')}>'help'</span>
            {isAr ? ' لعرض الأوامر المتاحة.' : ' for valid directives.'}
          </div>
        );
    }

    setHistory((prev) => [...prev, { command: cmdText, output: response }]);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleCommand(input);
    setInput('');
  };

  // Scroll only the terminal body (never the page) when history updates
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <section id="terminal" className="py-16 border-t border-slate-200 dark:border-white/10 terminal-sim relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TERMINAL CONTAINER (always LTR console aesthetic) */}
        <div dir="ltr" className="text-left rounded-2xl glass-card border border-slate-200 dark:border-white/10 overflow-hidden shadow-2xl">
          
          {/* TOP BAR */}
          <div className="bg-[#0b1329]/90 px-4 py-3 border-b border-white/10 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono-code text-slate-400 ml-2">hasan@robotics-core: ~/portfolio</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-code text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>TERMINAL READY</span>
            </div>
          </div>

          {/* TERMINAL BODY */}
          <div ref={bodyRef} className="p-4 sm:p-6 bg-[#070d1e]/85 font-mono-code text-xs sm:text-sm min-h-[300px] max-h-[440px] overflow-y-auto space-y-4">
            {history.map((entry, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center gap-2 text-amber-400 font-semibold">
                  <span className="text-emerald-400">hasan@core:~$</span>
                  <span>{entry.command}</span>
                </div>
                <div className="ps-4 text-slate-300" dir={isAr ? 'auto' : 'ltr'}>{entry.output}</div>
              </div>
            ))}
          </div>

          {/* QUICK PROMPT PILLS */}
          <div className="p-3 bg-[#0b1329]/80 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs font-mono-code backdrop-blur-md">
            <span className="text-slate-400 mr-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> {t.quickCLI}
            </span>
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                onClick={() => handleCommand(cmd)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-500/10 text-slate-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/40 transition-all cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* INPUT LINE */}
          <form onSubmit={onSubmit} className="p-3 bg-[#070d1e]/95 border-t border-white/10 flex items-center gap-2">
            <label htmlFor="terminal-input" className="sr-only">Terminal command</label>
            <span className="text-emerald-400 font-mono-code text-xs sm:text-sm font-bold pl-2">
              hasan@core:~$
            </span>
            <input
              id="terminal-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent border-none outline-none font-mono-code text-xs sm:text-sm text-amber-300 placeholder:text-slate-600"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-mono-code text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{t.runBtn}</span>
              <CornerDownLeft className="w-3 h-3" />
            </button>
          </form>

        </div>
      </div>
    </section>
  );
};
