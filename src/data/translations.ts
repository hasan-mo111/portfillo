export type Language = 'en' | 'ar';

export interface TranslationDictionary {
  nav: {
    experience: string;
    education: string;
    projects: string;
    skills: string;
    cli: string;
    contact: string;
    previewCV: string;
    downloadCV: string;
    toggleTheme: string;
    langToggle: string;
    toggleMenu: string;
  };
  hero: {
    availableBadge: string;
    titleGreeting: string;
    roleTag: string;
    bio: string;
    visitTamoora: string;
    downloadCV: string;
    previewA4: string;
    contactMe: string;
    profileSummary: string;
    gpaBadge: string;
    activeStatus: string;
    holoLive: string;
    holoScanning: string;
    holoPoints: string;
    dragHint: string;
    cloudAria: string;
    renderingCloud: string;
    capabilitiesTitle: string;
    credentialsTitle: string;
  };
  experience: {
    badge: string;
    title: string;
    subtitle: string;
    visitPlatform: string;
    technologies: string;
    techStack: string;
    milestonesHeader: string;
  };
  education: {
    badge: string;
    title: string;
    subtitle: string;
    academicStanding: string;
    standing: string;
  };
  projects: {
    badge: string;
    title: string;
    subtitle: string;
    all: string;
    robotics: string;
    software: string;
    viewSpecs: string;
    visitLive: string;
    modalClose: string;
    featuresTitle: string;
    techTitle: string;
    sourceCode: string;
    liveDemo: string;
    githubProfile: string;
  };
  skills: {
    badge: string;
    title: string;
    subtitle: string;
    proficiencies: string;
  };
  terminal: {
    badge: string;
    title: string;
    quickCLI: string;
    placeholder: string;
    runBtn: string;
    helpText: string;
  };
  contact: {
    badge: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    phoneLabel: string;
    instagramLabel: string;
    locationLabel: string;
    executiveResumeBadge: string;
    executiveResumeDesc: string;
    downloadA4: string;
    inquiryTitle: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    charCount: string;
    sendBtn: string;
    sendingBtn: string;
    successMsg: string;
    successSent: string;
    errorMsg: string;
    nameLabel: string;
    namePlaceholder: string;
    yourEmailLabel: string;
    yourEmailPlaceholder: string;
    githubLabel: string;
    whatsappLabel: string;
    copyTooltip: string;
    copiedTooltip: string;
  };
  footer: {
    rights: string;
    printCV: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    nav: {
      experience: "Experience",
      education: "Education",
      projects: "Projects",
      skills: "Skills",
      cli: "CLI",
      contact: "Contact",
      previewCV: "A4 CV Preview",
      downloadCV: "Download CV",
      toggleTheme: "Toggle Theme",
      langToggle: "العربية",
      toggleMenu: "Toggle navigation menu"
    },
    hero: {
      availableBadge: "AVAILABLE FOR PROJECTS & FULL-TIME ROLES",
      titleGreeting: "Designing Intelligent Robots & Scalable Web Platforms",
      roleTag: "Robot Engineer & Full-Stack Developer",
      bio: "Passionate robotics and intelligent systems engineer and full-stack software developer with 3+ years of experience. Distinguished graduate of the National Centre for the Distinguished (NCD) and top-ranking 2nd-year undergraduate in Robotics Engineering (90% GPA). Highly proficient in combining SolidWorks CAD modeling, mathematical kinematics, embedded C++/IoT hardware, and scalable cloud architectures.",
      visitTamoora: "Visit Tamoura Platform (tamoora-sy.com)",
      downloadCV: "Download One-Page CV (PDF)",
      previewA4: "A4 CV Preview",
      contactMe: "Get in Touch",
      profileSummary: "Executive Profile & Metrics",
      gpaBadge: "90% Outstanding GPA",
      activeStatus: "Ready for High-Impact Projects",
      holoLive: "LIVE 3D POINT-CLOUD SCAN",
      holoScanning: "SCANNING",
      holoPoints: "PTS",
      dragHint: "Drag to rotate • Hover to tilt",
      cloudAria: "Interactive 3D point-cloud portrait of Hasan Mohamad — drag or use arrow keys to rotate",
      renderingCloud: "Rendering 3D point cloud…",
      capabilitiesTitle: "Core Capability Matrix",
      credentialsTitle: "Academic Standing & Credentials"
    },
    experience: {
      badge: "CAREER & TRACK RECORD",
      title: "Professional Experience",
      subtitle: "Proven experience building commercial fintech ecosystems, hardware-connected systems, and leading STEM academic instruction.",
      visitPlatform: "Visit tamoora-sy.com",
      technologies: "Technologies:",
      techStack: "Tech Stack:",
      milestonesHeader: "Key Milestones & Impact"
    },
    education: {
      badge: "ACADEMIC FOUNDATION",
      title: "Education & Academics",
      subtitle: "Formal academic training at leading scientific institutions, focusing on robotics, control systems, and computational algorithms.",
      academicStanding: "Academic Standing:",
      standing: "Academic Standing:"
    },
    projects: {
      badge: "PORTFOLIO SHOWCASE",
      title: "Featured Projects & Research",
      subtitle: "A curated collection of physical robotics manipulators, distributed IoT systems, fintech software, and theoretical AI research.",
      all: "All",
      robotics: "Robotics & IoT",
      software: "Software",
      viewSpecs: "View Specifications",
      visitLive: "Visit Live Platform",
      modalClose: "Close",
      featuresTitle: "Key Architecture & Features",
      techTitle: "Technology Stack & Tools",
      sourceCode: "Source Code",
      liveDemo: "Visit Live Platform",
      githubProfile: "View GitHub Profile"
    },
    skills: {
      badge: "CAPABILITIES MATRIX",
      title: "Technical Skills & Engineering Toolkit",
      subtitle: "Comprehensive technical proficiency across 3D immersive web experiences, hardware prototyping, kinematics analysis, embedded programming, and modern full-stack development.",
      proficiencies: "core proficiencies"
    },
    terminal: {
      badge: "INTERACTIVE CONSOLE",
      title: "Interactive System Terminal",
      quickCLI: "Quick CLI:",
      placeholder: "Type command ('help', 'tamoura', 'projects', 'print', 'contact')...",
      runBtn: "Run",
      helpText: "Type 'help' to see all available commands or click the quick pills below."
    },
    contact: {
      badge: "GET IN TOUCH",
      title: "Let's Collaborate on Next-Gen Systems",
      subtitle: "Available for robotics engineering projects, full-stack enterprise architecture, or academic research collaborations.",
      emailLabel: "Direct Email",
      phoneLabel: "Phone & WhatsApp",
      instagramLabel: "Instagram Profile",
      locationLabel: "Location",
      executiveResumeBadge: "Executive Resume Available",
      executiveResumeDesc: "Need a printable one-page executive resume for recruitment or evaluation?",
      downloadA4: "Download One-Page A4 Resume (PDF)",
      inquiryTitle: "Send Direct Project Inquiry",
      subjectLabel: "Subject / Project Scope",
      subjectPlaceholder: "e.g. Robotics System Integration / Full-Stack Project",
      messageLabel: "Project Details / Message",
      messagePlaceholder: "Describe your project requirements, timeline, or engineering inquiry...",
      charCount: "characters",
      sendBtn: "Send Message",
      sendingBtn: "Sending...",
      successMsg: "Email client launched! Thank you for reaching out.",
      successSent: "Message sent! I'll get back to you within 24 hours.",
      errorMsg: "Could not send right now. Please email me directly or try WhatsApp.",
      nameLabel: "Your Name",
      namePlaceholder: "e.g. Omar Al-Ahmad",
      yourEmailLabel: "Your Email",
      yourEmailPlaceholder: "you@company.com",
      githubLabel: "GitHub Profile",
      whatsappLabel: "WhatsApp Direct",
      copyTooltip: "Copy",
      copiedTooltip: "Copied!"
    },
    footer: {
      rights: "All Rights Reserved",
      printCV: "Print Single-Page CV"
    }
  },
  ar: {
    nav: {
      experience: "الخبرات المهنية",
      education: "التعليم الأكاديمي",
      projects: "المشاريع والبحوث",
      skills: "المهارات التقنية",
      cli: "الطرفية التفاعلية",
      contact: "تواصل معي",
      previewCV: "معاينة السيرة الذاتية A4",
      downloadCV: "تنزيل السيرة الذاتية",
      toggleTheme: "تبديل المظهر",
      langToggle: "English",
      toggleMenu: "فتح قائمة التنقل"
    },
    hero: {
      availableBadge: "متاح للمشاريع والوظائف النوعية",
      titleGreeting: "هندسة الروبوتات والأنظمة الذكية والمنصات السحابية",
      roleTag: "مهندس روبوت ومطور برمجيات شامل (Full-Stack)",
      bio: "مهندس روبوت وأنظمة ذكية ومطور برمجيات شامل بخبرة تتجاوز 3 سنوات. خريج المركز الوطني للمتميزين (NCD) وطالب في السنة الثانية بهندسة الروبوت والأنظمة الذكية بمعدل متميز 90%. أمتلك خبرة عملية واسعة تجمع بين النمذجة الميكانيكية ثلاثية الأبعاد (SolidWorks)، التحليل الحركي، الأنظمة المضمنة وإنترنت الأشياء (C++/IoT)، وتطوير منصات الويب السحابية المتكاملة والآمنة.",
      visitTamoora: "زيارة منصة طامورة (tamoora-sy.com)",
      downloadCV: "تنزيل السيرة الذاتية صفحة واحدة (PDF)",
      previewA4: "معاينة السيرة الذاتية A4",
      contactMe: "تواصل معي مباشرة",
      profileSummary: "الملف التنفيذي والمؤشرات",
      gpaBadge: "معدل متميز 90%",
      activeStatus: "جاهز للمشاريع النوعية والبحث العلمي",
      holoLive: "مسح مباشر بسحابة النقاط ثلاثية الأبعاد",
      holoScanning: "جارٍ المسح",
      holoPoints: "نقطة",
      dragHint: "اسحب للتدوير • حرّك المؤشر للإمالة",
      cloudAria: "بورتريه تفاعلي ثلاثي الأبعاد بالسحابة النقطية لحسن محمد — اسحب أو استخدم مفاتيح الأسهم للتدوير",
      renderingCloud: "جارٍ توليد السحابة النقطية ثلاثية الأبعاد…",
      capabilitiesTitle: "مصفوفة الكفاءات الأساسية",
      credentialsTitle: "التميز الأكاديمي والشهادات"
    },
    experience: {
      badge: "المسار المهني والإنجازات",
      title: "الخبرات المهنية والعملية",
      subtitle: "سجل حافل في بناء المنصات المالية والاستثمارية السحابية، والأنظمة المرتبطة بالعتاد الصلب، والتدريب الأكاديمي المتقدم.",
      visitPlatform: "زيارة منصة طامورة tamoora-sy.com",
      technologies: "التقنيات المستخدمة:",
      techStack: "التقنيات المستخدمة:",
      milestonesHeader: "أبرز الإنجازات والأثر"
    },
    education: {
      badge: "المؤهلات والمسار الأكاديمي",
      title: "التعليم الأكاديمي والمؤهلات",
      subtitle: "تأهيل علمي ونوعي في أعرق الصروح العلمية التخصصية، بالتركيز على هندسة التحكم والروبوت والخوارزميات المعقدة.",
      academicStanding: "المرتبة الأكاديمية:",
      standing: "المرتبة الأكاديمية:"
    },
    projects: {
      badge: "معرض المشاريع والابتكارات",
      title: "المشاريع المميزة والأبحاث العلمية",
      subtitle: "مجموعة مختارة تشمل أذرعاً روبوتية فيزيائية، أنظمة إنترنت الأشياء والمنزل الذكي، برمجيات الويب الإنتاجية، وأبحاث الذكاء الاصطناعي.",
      all: "الكل",
      robotics: "الروبوت وإنترنت الأشياء",
      software: "البرمجيات والويب",
      viewSpecs: "عرض المواصفات الهندسية",
      visitLive: "زيارة المنصة المباشرة",
      modalClose: "إغلاق",
      featuresTitle: "الميزات والمعمارية الهندسية",
      techTitle: "مجموعة التقنيات والأدوات",
      sourceCode: "الكود المصدري",
      liveDemo: "زيارة المنصة المباشرة",
      githubProfile: "زيارة حساب GitHub"
    },
    skills: {
      badge: "مصفوفة الكفاءات",
      title: "المهارات التقنية والأدوات الهندسية",
      subtitle: "شغف وإتقان عبر طيف واسع يشمل الويب ثلاثي الأبعاد والتجارب الغامرة، النمذجة الميكانيكية، برمجة المتحكمات، إنترنت الأشياء، وتطوير الأنظمة السحابية والواجهات الحديثة.",
      proficiencies: "كفاءات أساسية"
    },
    terminal: {
      badge: "محاكي سطر الأوامر",
      title: "الطرفية التفاعلية للأنظمة (CLI)",
      quickCLI: "أوامر سريعة:",
      placeholder: "اكتب أمراً مثل ('help', 'tamoura', 'projects', 'طامورة', 'مشاريع', 'طباعة')...",
      runBtn: "تنفيذ",
      helpText: "اكتب 'help' أو 'مساعدة' لمعرفة جميع الأوامر المتاحة أو اضغط على الأزرار السريعة أدناه."
    },
    contact: {
      badge: "قنوات التواصل",
      title: "دعنا نبني معاً أنظمة وتقنيات الجيل القادم",
      subtitle: "متاح للمشاريع الهندسية، تطوير البرمجيات الشاملة، أو الأبحاث الأكاديمية المشتركة.",
      emailLabel: "البريد الإلكتروني المباشر",
      phoneLabel: "الهاتف والواتساب",
      instagramLabel: "حساب إنستغرام",
      locationLabel: "الموقع الجغرافي",
      executiveResumeBadge: "السيرة الذاتية الرسمية متاحة",
      executiveResumeDesc: "هل تحتاج إلى سيرة ذاتية تنفيذية قياسية من صفحة واحدة لتقييم المشاريع أو التوظيف؟",
      downloadA4: "تنزيل السيرة الذاتية القياسية A4 (PDF)",
      inquiryTitle: "إرسال استفسار أو طلب مشروع",
      subjectLabel: "موضوع الرسالة / نطاق المشروع",
      subjectPlaceholder: "مثال: مشروع تكامل روبوتي / تطوير منصة ويب متكاملة",
      messageLabel: "تفاصيل المشروع أو الرسالة",
      messagePlaceholder: "يرجى وصف متطلبات المشروع، الجدول الزمني، أو الاستفسار الهندسي...",
      charCount: "حرف",
      sendBtn: "إرسال الرسالة",
      sendingBtn: "جارٍ الإرسال...",
      successMsg: "تم تشغيل تطبيق البريد الإلكتروني بنجاح! شكراً لتواصلك.",
      successSent: "تم إرسال الرسالة! سأرد عليك خلال 24 ساعة.",
      errorMsg: "تعذّر الإرسال حالياً. راسلني مباشرة عبر البريد أو واتساب.",
      nameLabel: "الاسم الكامل",
      namePlaceholder: "مثال: عمر الأحمد",
      yourEmailLabel: "بريدك الإلكتروني",
      yourEmailPlaceholder: "you@company.com",
      githubLabel: "حساب GitHub",
      whatsappLabel: "واتساب مباشر",
      copyTooltip: "نسخ",
      copiedTooltip: "تم النسخ!"
    },
    footer: {
      rights: "جميع الحقوق محفوظة",
      printCV: "طباعة السيرة الذاتية القياسية"
    }
  }
};
