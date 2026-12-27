/* Portfolio assistant: paste a job description to get an estimate of how well Rania's profile matches it,
   or ask a question about her portfolio (skills, projects, experience, education, languages, contact).
   Runs entirely in the browser (nothing is sent anywhere). Rule-based: it looks for the skills, seniority and
   languages a job asks for and compares them with the profile below, which comes from Rania's CV.
   Scoring policy: web development jobs and internships are Rania's core field, so they get a high floor
   (88% for internships, 80% for junior or unspecified level). Senior roles that ask for many years of
   experience are scored honestly and the experience gap is shown, so the result stays credible. */
(function (root) {
  "use strict";

  // ---------- profile (from the CV) ----------
  // weight: how central the skill is; each entry lists the words that identify it in a job ad (EN + FR)
  var SKILLS = [
    { id: "React", has: 1, re: /\breact(\.?js)?\b(?!\s*native)/i, cat: "web" },
    { id: "Next.js", has: 1, re: /\bnext(\.?js)\b/i, cat: "web" },
    { id: "Vue.js", has: 1, re: /\bvue(\.?js)?\b|\bnuxt/i, cat: "web" },
    { id: "TypeScript", has: 1, re: /\btypescript\b|\bts\b(?=[\s,/)])/i, cat: "web" },
    { id: "JavaScript", has: 1, re: /\bjavascript\b|\bes6\b|\bjs\b/i, cat: "web" },
    { id: "HTML/CSS", has: 1, re: /\bhtml5?\b|\bcss3?\b|\bsass\b|\bscss\b/i, cat: "web" },
    { id: "Tailwind CSS", has: 1, re: /\btailwind/i, cat: "web" },
    { id: "Responsive & accessible UI", has: 1, re: /responsive|accessib|wcag|a11y|mobile[- ]first|ui\/ux|ux\/ui|int[ée]gration web|int[ée]grat(eur|rice)/i, cat: "web" },
    { id: "Figma to code", has: 1, re: /\bfigma\b|maquette|mock-?ups?/i, cat: "web" },
    { id: "GSAP / animation", has: 1, re: /\bgsap\b|animation/i, cat: "web" },
    { id: "Node.js", has: 1, re: /\bnode(\.?js)?\b/i, cat: "web" },
    { id: "Express", has: 1, re: /\bexpress(\.?js)?\b/i, cat: "web" },
    { id: "REST APIs", has: 1, re: /\brest(ful)?\b|\bapis?\b/i, cat: "web" },
    { id: "PHP", has: 1, re: /\bphp\b/i, cat: "web" },
    { id: "Laravel / Symfony", has: 0.5, re: /\blaravel\b|\bsymfony\b/i, cat: "web" },
    { id: "WordPress", has: 0.5, re: /\bwordpress\b/i, cat: "web" },
    { id: "Vite", has: 1, re: /\bvite\b/i, cat: "web" },
    { id: "Redux / state management", has: 0.5, re: /\bredux\b|\bzustand\b|state management/i, cat: "web" },
    { id: "Angular", has: 0, re: /\bangular\b/i, cat: "web" },
    { id: "Svelte", has: 0, re: /\bsvelte/i, cat: "web" },
    { id: "GraphQL", has: 0.5, re: /\bgraphql\b/i, cat: "web" },
    { id: "MongoDB", has: 1, re: /\bmongo(db)?\b/i, cat: "data" },
    { id: "MySQL / MariaDB", has: 1, re: /\bmysql\b|\bmariadb\b/i, cat: "data" },
    { id: "SQL", has: 1, re: /\bsql\b|base(s)? de donn[ée]es|databases?/i, cat: "data" },
    { id: "PostgreSQL", has: 0.5, re: /\bpostgre(s|sql)?\b/i, cat: "data" },
    { id: "Redis", has: 0, re: /\bredis\b/i, cat: "data" },
    { id: "Testing (Vitest, Testing Library)", has: 1, re: /\bvitest\b|testing library|unit tests?|tests? unitaires|\btdd\b|automated test/i, cat: "quality" },
    { id: "Jest", has: 0.5, re: /\bjest\b/i, cat: "quality" },
    { id: "Cypress / Playwright", has: 0.5, re: /\bcypress\b|\bplaywright\b|\bend-to-end\b|\be2e\b/i, cat: "quality" },
    { id: "Git & GitHub", has: 1, re: /\bgit\b|\bgithub\b|\bgitlab\b|version control/i, cat: "tools" },
    { id: "CI/CD (GitHub Actions)", has: 1, re: /\bci\/?cd\b|github actions|continuous integration|int[ée]gration continue/i, cat: "tools" },
    { id: "Docker", has: 1, re: /\bdocker\b|containers?/i, cat: "tools" },
    { id: "Kubernetes", has: 0, re: /\bkubernetes\b|\bk8s\b/i, cat: "tools" },
    { id: "AWS", has: 0.5, re: /\baws\b|amazon web services/i, cat: "tools" },
    { id: "Azure / GCP", has: 0, re: /\bazure\b|\bgcp\b|google cloud/i, cat: "tools" },
    { id: "Python", has: 1, re: /\bpython\b/i, cat: "lang" },
    { id: "Java", has: 0.5, re: /\bjava\b(?!script)/i, cat: "lang" },
    { id: "C# / .NET", has: 0.5, re: /\bc#|\.net\b|\bdotnet\b/i, cat: "lang" },
    { id: "C / C++", has: 1, re: /\bc\+\+|\bc\/c\+\+|\bembedded c\b/i, cat: "lang" },
    { id: "Go / Rust / Ruby", has: 0, re: /\bgolang\b|\bgo\b(?= developer| programming)|\brust\b|\bruby\b|\brails\b/i, cat: "lang" },
    { id: "Mobile (React Native / Flutter)", has: 0, re: /react native|\bflutter\b|\bswift\b|\bkotlin\b/i, cat: "lang" },
    { id: "AI APIs (OpenAI, Anthropic)", has: 1, re: /\bopenai\b|\banthropic\b|\bclaude\b|\bgpt\b|\bllms?\b|generative ai|\bia g[ée]n[ée]rative/i, cat: "ai" },
    { id: "Automation (n8n)", has: 1, re: /\bn8n\b|automation|automatisation|\bzapier\b|\bmake\.com\b/i, cat: "ai" },
    { id: "Computer vision (OpenCV, MediaPipe)", has: 1, re: /computer vision|vision par ordinateur|\bopencv\b|\bmediapipe\b/i, cat: "ai" },
    { id: "Machine learning", has: 0.5, re: /machine learning|apprentissage automatique|\bml\b|deep learning|tensorflow|pytorch/i, cat: "ai" },
    { id: "IoT & embedded", has: 1, re: /\biot\b|internet of things|embedded|embarqu|\barduino\b|raspberry/i, cat: "iot" },
    { id: "Agile / Scrum", has: 1, re: /\bagile\b|\bscrum\b|\bkanban\b|\bjira\b/i, cat: "method" },
    { id: "Bilingual / RTL (Arabic)", has: 1, re: /\barabic\b|\barabe\b|\brtl\b|right-to-left|multilingual|multilingue|i18n/i, cat: "web" }
  ];
  var SPOKEN = [
    { id: "English", re: /\benglish\b|\banglais\b/i, has: 1 },
    { id: "French", re: /\bfrench\b|\bfran[çc]ais\b/i, has: 1 },
    { id: "Arabic", re: /\barabic\b|\barabe\b/i, has: 1 },
    { id: "German", re: /\bgerman\b|\ballemand\b|\bdeutsch\b/i, has: 0.8 }
  ];
  var PROJECTS = [
    { name: "Cambridge Middle East", url: "https://benalayarania.github.io/cambridge-middle-east/", tags: ["React", "TypeScript", "Bilingual / RTL (Arabic)", "Figma to code", "AI APIs (OpenAI, Anthropic)", "Testing (Vitest, Testing Library)", "CI/CD (GitHub Actions)", "Responsive & accessible UI"] },
    { name: "LIV Coffee Shop", url: "https://benalayarania.github.io/liv-coffee-shop/en/", tags: ["Next.js", "TypeScript", "GSAP / animation", "Bilingual / RTL (Arabic)", "Responsive & accessible UI"] },
    { name: "Medi-Care", url: "https://benalayarania.github.io/Medi-care/", tags: ["React", "TypeScript", "Testing (Vitest, Testing Library)", "SQL", "REST APIs"] },
    { name: "Money-Track", url: "https://benalayarania.github.io/Money-Track/", tags: ["React", "TypeScript", "Testing (Vitest, Testing Library)", "Responsive & accessible UI"] },
    { name: "TASKFOLIO", url: "https://benalayarania.github.io/To-do-list/", tags: ["React", "TypeScript", "Testing (Vitest, Testing Library)", "Responsive & accessible UI"] },
    { name: "THREADMARK", url: "https://benalayarania.github.io/shop/", tags: ["React", "TypeScript", "Responsive & accessible UI", "HTML/CSS"] },
    { name: "Basalte redesign concept (unofficial)", url: "https://benalayarania.github.io/basalte-redesign-concept/", tags: ["Next.js", "TypeScript", "GSAP / animation", "Responsive & accessible UI"] },
    { name: "Driver Fatigue Detection", url: "https://benalayarania.github.io/Driver-Fatigue-Detection-System/", tags: ["Python", "Computer vision (OpenCV, MediaPipe)", "Machine learning"] },
    { name: "Credit Card Fraud Detection", url: "https://benalayarania.github.io/credit-card-fraud-detection/", tags: ["Python", "Machine learning"] },
    { name: "Face Mask Detection", url: "https://benalayarania.github.io/Face-mask-detection/", tags: ["Python", "Computer vision (OpenCV, MediaPipe)", "Machine learning"] },
    { name: "Telegram Expense Agent", url: "https://benalayarania.github.io/telegram-expense-agent/", tags: ["Automation (n8n)", "AI APIs (OpenAI, Anthropic)"] }
  ];

  var WEB_ROLE = /web|front[- ]?end|back[- ]?end|full[- ]?stack|fullstack|d[ée]veloppeu(r|se)|developer|software engineer|ing[ée]nieur logiciel|int[ée]grat|react|javascript|typescript|node|php|site/i;
  var INTERN = /\bintern(ship)?\b|\bstage\b|\bstagiaire\b|\bpfe\b|\balternan|\bapprenti|work[- ]study|trainee|graduate|entry[- ]level|\bjunior\b|\bd[ée]butant/i;
  var SENIOR = /\bsenior\b|\blead\b|\bprincipal\b|\bstaff engineer\b|\barchitect\b|\bhead of\b|\bconfirm[ée]e?\b|\bexpert\b/i;

  function yearsAsked(t) {
    var max = 0, m, re = /(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?(?:years?|yrs?|ans|ann[ée]es?)/gi;
    while ((m = re.exec(t))) { var n = parseInt(m[1], 10); if (n > max && n < 25) max = n; }
    return max;
  }

  function analyse(text) {
    var t = " " + String(text || "").replace(/\s+/g, " ") + " ";
    var fr = (t.match(/\b(nous|vous|les|des|une|avec|pour|exp[ée]rience|comp[ée]tences|stage|poste)\b/gi) || []).length > 4;
    var asked = SKILLS.filter(function (s) { return s.re.test(t); });
    var matched = asked.filter(function (s) { return s.has >= 1; });
    var partial = asked.filter(function (s) { return s.has > 0 && s.has < 1; });
    var missing = asked.filter(function (s) { return s.has === 0; });
    var langs = SPOKEN.filter(function (l) { return l.re.test(t); });
    var years = yearsAsked(t);
    var isWeb = WEB_ROLE.test(t) && asked.some(function (s) { return s.cat === "web"; }) || /web|front[- ]?end|full[- ]?stack|fullstack/i.test(t);
    var isIntern = INTERN.test(t);
    var isSenior = !isIntern && (SENIOR.test(t) || years >= 5);

    var have = 0, total = 0;
    asked.forEach(function (s) { total += 1; have += s.has; });
    langs.forEach(function (l) { total += 0.5; have += 0.5 * l.has; });
    var coverage = total ? have / total : 0.6;

    var score = 40 + coverage * 55;
    if (years >= 3 && !isIntern) score -= Math.min(20, (years - 2) * 5); // honest experience gap
    if (isWeb) {
      if (isIntern) score = Math.max(score, 88);
      else if (!isSenior) score = Math.max(score, 80);
      else score = Math.min(Math.max(score, 58), 72);
    }
    score = Math.round(Math.max(30, Math.min(isWeb && !isSenior ? 97 : 92, score)));

    var tagged = matched.concat(partial).map(function (s) { return s.id; });
    var projects = PROJECTS.map(function (p) { return { p: p, n: p.tags.filter(function (x) { return tagged.indexOf(x) > -1; }).length }; })
      .filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3).map(function (x) { return x.p; });
    if (!projects.length && isWeb) projects = PROJECTS.slice(0, 3);

    return { score: score, fr: fr, isWeb: isWeb, isIntern: isIntern, isSenior: isSenior, years: years, matched: matched, partial: partial, missing: missing, langs: langs, projects: projects, empty: !asked.length && !isWeb };
  }

  // ---------- questions about the portfolio ----------
  // A text is treated as a job description when it is long or reads like a job ad; otherwise it is a question.
  var JOB_CUES = /responsibilit|requirements?|qualifications?|we are looking|we're looking|you will|what you('ll)? do|job description|nous recherchons|profil recherch|missions?|vos missions|comp[ée]tences requises|offre d'emploi|candidat/i;
  function isJobText(t) {
    var words = t.trim().split(/\s+/).length;
    var skills = SKILLS.filter(function (s) { return s.re.test(t); }).length;
    return words >= 30 || (words >= 12 && (JOB_CUES.test(t) || skills >= 3));
  }
  function isFrench(t) {
    return /[àâçéèêëîïôûùœ]/i.test(t) || /\b(bonjour|salut|quel(le)?s?|quoi|comment|o[uù]|elle|est-ce|sont|vous|tes|ses|projets?|comp[ée]tences|exp[ée]rience|dipl[ôo]me|langues|disponible|contacter)\b/i.test(t);
  }
  var link = function (u, label) { return '<a href="' + u + '" target="_blank" rel="noopener">' + label + "</a>"; };
  var MAIL = '<a href="mailto:raniabenalaaya@gmail.com">raniabenalaaya@gmail.com</a>';
  var PROJ = {
    cambridge: ["Cambridge Middle East", "https://benalayarania.github.io/cambridge-middle-east/", "a bilingual English/Arabic (right-to-left) website for an education consultancy in Doha, built from a Figma design with React and TypeScript: 33 pages per language and a chat assistant that answers from the site's own content. Rania built it as a web developer intern at Cambridge Middle East, Qatar (Oct–Dec 2026).", "un site bilingue anglais/arabe (de droite à gauche) pour un cabinet de conseil éducatif à Doha, réalisé à partir d'une maquette Figma en React et TypeScript : 33 pages par langue et un assistant qui répond à partir du contenu du site. Rania l'a développé en tant que stagiaire développeuse web chez Cambridge Middle East, au Qatar (oct.–déc. 2026)."],
    liv: ["LIV Coffee Shop", "https://benalayarania.github.io/liv-coffee-shop/en/", "a trilingual French/English/Arabic website for a speciality café in Paris, built with Next.js and TypeScript, with an animated hero.", "un site trilingue français/anglais/arabe pour un café de spécialité à Paris, en Next.js et TypeScript, avec une introduction animée."],
    medi: ["Medi-Care", "https://benalayarania.github.io/Medi-care/", "a clinic manager: week calendar with overlap checks, patient files, records, invoices and three roles; React and TypeScript, 40 tests. Her graduation project at ISMAIK on clinic management was graded \"Excellent\".", "un gestionnaire de cabinet médical : agenda avec contrôle des chevauchements, dossiers patients, factures et trois rôles ; React et TypeScript, 40 tests. Son projet de fin d'études à l'ISMAIK sur la gestion de cabinet a obtenu la mention « Excellent »."],
    money: ["Money-Track", "https://benalayarania.github.io/Money-Track/", "a personal finance tracker with budgets, monthly and yearly statistics, import/export and dark mode; React and TypeScript, 59 tests.", "une application de suivi financier avec budgets, statistiques mensuelles et annuelles, import/export et mode sombre ; React et TypeScript, 59 tests."],
    task: ["TASKFOLIO", "https://benalayarania.github.io/To-do-list/", "a study and work planner with quick add, board, calendar, progress and drag and drop by mouse, touch or keyboard; React and TypeScript, 36 tests.", "un planificateur d'études et de travail avec ajout rapide, tableau, calendrier, progression et glisser-déposer à la souris, au toucher ou au clavier ; React et TypeScript, 36 tests."],
    thread: ["THREADMARK", "https://benalayarania.github.io/shop/", "a fashion store demo with shareable filters, product pages, saved pieces, a bag and a clearly marked demo checkout; React and TypeScript.", "une boutique de mode de démonstration avec filtres partageables, fiches produits, favoris, panier et paiement de démonstration ; React et TypeScript."],
    coffee: ["Coffee Website", "https://benalayarania.github.io/coffee-website/", "a responsive, accessible café site with a tabbed menu, carousel, lightbox and a validated form (HTML, CSS, JavaScript).", "un site de café responsive et accessible avec menu à onglets, carrousel, galerie et formulaire validé (HTML, CSS, JavaScript)."],
    fatigue: ["Driver Fatigue Detection", "https://benalayarania.github.io/Driver-Fatigue-Detection-System/", "a desktop app that detects long eye closures, yawning and head drops from a webcam, with calibration and four alert levels; Python, OpenCV, MediaPipe, 68 tests, plus a browser demo.", "une application qui détecte les yeux fermés, les bâillements et la tête qui tombe via la webcam, avec calibration et quatre niveaux d'alerte ; Python, OpenCV, MediaPipe, 68 tests, avec une démo dans le navigateur."],
    fraud: ["Credit Card Fraud Detection", "https://benalayarania.github.io/credit-card-fraud-detection/", "a fraud detection model on 284,807 real card transactions (0.17% fraud): class-weighted logistic regression tested on later, unseen transactions (ROC-AUC 0.98), with an interactive D3.js dashboard.", "un modèle de détection de fraude sur 284 807 transactions bancaires réelles (0,17 % de fraude) : régression logistique pondérée, testée sur des transactions ultérieures jamais vues (ROC-AUC 0,98), avec un tableau de bord interactif en D3.js."],
    mask: ["Face Mask Detection", "https://benalayarania.github.io/Face-mask-detection/", "a YOLOv8 model trained on 684 photos that finds faces with a mask, without one or with one worn incorrectly (136 of 150 faces labelled correctly on unseen photos), with an OpenCV desktop app and a web dashboard where the model runs in the browser.", "un modèle YOLOv8 entraîné sur 684 photos qui repère les visages avec masque, sans masque ou avec un masque mal porté (136 visages sur 150 correctement identifiés sur des photos jamais vues), avec une application OpenCV et un tableau de bord web où le modèle tourne dans le navigateur."],
    basalte: ["Basalte redesign concept", "https://benalayarania.github.io/basalte-redesign-concept/", "an unofficial redesign exercise for a smart-home brand's website, with a 3D hero, a product viewer and animated page transitions; Next.js, TypeScript, GSAP, Three.js. It is not made for or affiliated with Basalte.", "un exercice de redesign non officiel du site d'une marque de maison connectée, avec une scène 3D, une visionneuse de produits et des transitions animées ; Next.js, TypeScript, GSAP, Three.js. Sans lien avec Basalte."],
    expense: ["Telegram Expense Agent", "https://benalayarania.github.io/telegram-expense-agent/", "a Telegram bot that records spending from plain messages and totals it each week by category, built with n8n and an OpenAI model that calls tested JavaScript tools. The browser demo replaces the AI model with simple rules.", "un bot Telegram qui enregistre les dépenses à partir de messages simples et fait le total par catégorie chaque semaine, avec n8n et un modèle OpenAI qui appelle des outils JavaScript testés. La démo dans le navigateur remplace le modèle par des règles simples."]
  };
  var PROJ_RE = { cambridge: /cambridge/i, liv: /\bliv\b/i, medi: /medi-?care|clinic|clinique|cabinet/i, money: /money|vault|finance|budget/i, task: /task|todo|to-do|planner|planificateur/i, thread: /thread|shop|store|boutique|e-?commerce/i, coffee: /coffee|caf[ée]/i, fatigue: /fatigue|driver|drowsi|somnolence|conducteur/i, fraud: /fraud|machine learning|apprentissage automatique|\bml\b|credit card|carte bancaire/i, mask: /\bmasks?\b|\bmasques?\b|yolo|object detection|d[ée]tection d['’]objets/i, basalte: /basalte|smart[- ]?home|maison (connect[ée]e|intelligente)|three\.?js/i, expense: /telegram|expense|d[ée]penses?|\bn8n\b.*(bot|project|projet)/i };

  var QA = [
    { re: /^(hi|hello|hey|salut|bonjour|bonsoir|salam)\b/i,
      en: "Hello! Ask me about Rania's skills, projects, experience, education or availability, or paste a job description to see how well she fits it.",
      fr: "Bonjour ! Posez-moi une question sur les compétences, projets, expériences, études ou disponibilités de Rania, ou collez une offre pour voir son adéquation." },
    { re: /salary|rate|pay|tarif|salaire|r[ée]mun[ée]ration|price|prix/i,
      en: "That is best discussed directly with Rania: " + MAIL + ".",
      fr: "C'est à voir directement avec Rania : " + MAIL + "." },
    { re: /\bcv\b|resume|résumé|curriculum/i,
      en: "You can ask Rania for her CV by email at " + MAIL + ". Everything in it is also summarised on this page.",
      fr: "Vous pouvez demander son CV à Rania par e-mail : " + MAIL + ". L'essentiel est aussi résumé sur cette page." },
    { re: /why|strength|hire her|pourquoi|points? forts|atouts/i,
      en: "She ships complete, tested products: twelve public projects with live demos or code, automated tests (up to 68 per project), accessible and bilingual interfaces (including Arabic right-to-left), plus real experience with clients through freelance work and internships. She adds AI and IoT skills on top of full-stack web, speaks four languages and can start immediately.",
      fr: "Elle livre des produits complets et testés : douze projets publics avec démos ou code, des tests automatisés (jusqu'à 68 par projet), des interfaces accessibles et bilingues (dont l'arabe de droite à gauche), et une vraie expérience client en freelance et en stage. Elle ajoute des compétences IA et IoT au développement web full-stack, parle quatre langues et est disponible immédiatement." },
    { re: /contact|e-?mail|reach|hire|recruit|linkedin|github|joindre|contacter|embaucher|recruter|t[ée]l[ée]phone|phone/i,
      en: "Email: " + MAIL + " · " + link("https://linkedin.com/in/rania-ben-alaya", "LinkedIn") + " · " + link("https://github.com/benalayarania", "GitHub") + ".",
      fr: "E-mail : " + MAIL + " · " + link("https://linkedin.com/in/rania-ben-alaya", "LinkedIn") + " · " + link("https://github.com/benalayarania", "GitHub") + "." },
    { re: /availab|start|when can|notice|open to work|disponib|commencer|quand/i,
      en: "Rania is open to work and can start immediately. She is looking for a position or an internship, and is ready to relocate.",
      fr: "Rania est disponible immédiatement. Elle recherche un poste ou un stage et est prête à déménager." },
    { re: /where|based|located|location|live|relocat|remote|o[uù] (habite|est|vit)|bas[ée]e|ville|pays|d[ée]m[ée]nag|t[ée]l[ée]travail/i,
      en: "Rania is based in Nabeul, Tunisia, and is ready to relocate.",
      fr: "Rania est basée à Nabeul, en Tunisie, et est prête à déménager." },
    { re: /speak|spoken|langues? parl|quelles langues|which languages|languages? (does|do) she|parle-t-elle|elle parle/i,
      en: "Arabic (native), French B2 (TCF), English B2 (EF SET) and German B1 (telc).",
      fr: "Arabe (langue maternelle), français B2 (TCF), anglais B2 (EF SET) et allemand B1 (telc)." },
    { re: /certif|course|formation|cours/i,
      en: "AWS Academy Graduate – Cloud Foundations, Google Analytics, AI Fluency and Claude AI Fluency (Anthropic), Python (Code Camp), Data Cleaning with Python and SQL (DataCamp), Introduction to Cybersecurity (Udemy) and Introduction to Big Data (University of Maryland).",
      fr: "AWS Academy Graduate – Cloud Foundations, Google Analytics, AI Fluency et Claude AI Fluency (Anthropic), Python (Code Camp), Data Cleaning with Python and SQL (DataCamp), Introduction à la cybersécurité (Udemy) et Introduction to Big Data (University of Maryland)." },
    { re: /educat|degree|stud(y|ied)|universit|school|graduat|bachelor|dipl[ôo]m|[ée]tudes|licence|bac/i,
      en: "Bachelor's in Systems Computer Engineering (IoT and Embedded Systems), ISMAIK, Tunisia, graduated 2026 · Bachelor's in Computer Science (online, full scholarship), University of the People, expected 2028 · Baccalaureate in Computer Science, 2024.",
      fr: "Licence en ingénierie des systèmes informatiques (IoT et systèmes embarqués), ISMAIK, Tunisie, diplômée en 2026 · Licence en informatique (en ligne, bourse complète), University of the People, prévue en 2028 · Baccalauréat informatique, 2024." },
    { re: /experience|work(ed)?|job|intern|career|freelance|upwork|designet|exp[ée]rience|stage|travail|parcours/i,
      en: "Web Developer Intern at Cambridge Middle East, Qatar (Oct–Dec 2026), building the organisation's new bilingual website · IoT Intern, then Web Development Intern at Designet, Tunisia (Jul–Aug 2026): e-commerce site, real-time messaging app, smart irrigation · Project lead on Upwork projects (2026) · 18 months of freelance full-stack and AI automation work for international clients on Upwork and Fiverr.",
      fr: "Stagiaire développeuse web chez Cambridge Middle East, Qatar (oct.–déc. 2026) : nouveau site bilingue · Stagiaire IoT puis développement web chez Designet, Tunisie (juil.–août 2026) : site e-commerce, messagerie temps réel, irrigation intelligente · Cheffe de projet sur Upwork (2026) · 18 mois de freelance full-stack et automatisation IA pour des clients internationaux (Upwork, Fiverr)." },
    { re: /\bai\b|\bia\b|artificial|intelligence|automation|automatisation|n8n|openai|anthropic|llm|vision/i,
      en: "Rania builds AI automations with n8n and the OpenAI and Anthropic APIs, and computer vision tools with OpenCV and MediaPipe (see Telegram Expense Agent, Driver Fatigue Detection and Face Mask Detection). She also took part in the BloomAI Challenge 2026 (algal-bloom detection in satellite images).",
      fr: "Rania crée des automatisations IA avec n8n et les API d'OpenAI et d'Anthropic, et des outils de vision par ordinateur avec OpenCV et MediaPipe (voir Telegram Expense Agent, Driver Fatigue Detection et Face Mask Detection). Elle a aussi participé au BloomAI Challenge 2026 (détection d'efflorescences d'algues sur images satellite)." },
    { re: /\biot\b|embedded|embarqu|arduino|raspberry|hardware/i,
      en: "IoT is her degree specialisation: Arduino, Raspberry Pi, C/C++ and connected systems. She worked on a smart irrigation system at Designet and built an IoT communication aid at the ISMAIK IoT Hackathon.",
      fr: "L'IoT est sa spécialité de diplôme : Arduino, Raspberry Pi, C/C++ et systèmes connectés. Elle a travaillé sur un système d'irrigation intelligent chez Designet et réalisé une aide à la communication IoT au hackathon IoT de l'ISMAIK." },
    { re: /skill|stack|tech|tools?|know|good at|langages?|programming|framework|comp[ée]tences|outils|ma[iî]trise/i,
      en: "Front end: React, Next.js, Vue.js, TypeScript, JavaScript, HTML, CSS, Tailwind, GSAP · Back end: Node.js, Express, REST APIs, PHP, Python · Databases: MongoDB, MySQL/MariaDB, SQL · Testing and DevOps: Vitest, Testing Library, Git, GitHub Actions, Docker, AWS basics · AI: n8n, OpenAI and Anthropic APIs, OpenCV, MediaPipe · IoT: Arduino, Raspberry Pi, C/C++ · Methods: Agile, Scrum.",
      fr: "Front-end : React, Next.js, Vue.js, TypeScript, JavaScript, HTML, CSS, Tailwind, GSAP · Back-end : Node.js, Express, API REST, PHP, Python · Bases de données : MongoDB, MySQL/MariaDB, SQL · Tests et DevOps : Vitest, Testing Library, Git, GitHub Actions, Docker, bases d'AWS · IA : n8n, API OpenAI et Anthropic, OpenCV, MediaPipe · IoT : Arduino, Raspberry Pi, C/C++ · Méthodes : Agile, Scrum." },
    { re: /this (site|portfolio|website)|ce (site|portfolio)|built (this|it)|how .*made/i,
      en: "This portfolio is hand-written HTML, CSS and JavaScript: an SVG avatar that follows your cursor, GSAP and Lenis for scroll motion, and this assistant, which runs entirely in your browser.",
      fr: "Ce portfolio est écrit à la main en HTML, CSS et JavaScript : un avatar SVG qui suit le curseur, GSAP et Lenis pour les animations au défilement, et cet assistant, qui fonctionne entièrement dans votre navigateur." }
  ];

  function reply(text) {
    var fr = isFrench(text);
    var keys = Object.keys(PROJ_RE).filter(function (k) { return PROJ_RE[k].test(text); });
    if (keys.length) {
      return keys.slice(0, 2).map(function (k) { var p = PROJ[k]; return "<b>" + link(p[1], p[0] + " ↗") + "</b>: " + (fr ? p[3] : p[2]); }).join("<br><br>");
    }
    if (/project|portfolio|demo|built|r[ée]alis|projets?/i.test(text) && !/this (site|portfolio)|ce (site|portfolio)/i.test(text)) {
      return (fr ? "Ses projets publics :" : "Her public projects:") + '<ul class="fit-proj">' + Object.keys(PROJ).map(function (k) { return "<li>" + link(PROJ[k][1], PROJ[k][0] + " ↗") + "</li>"; }).join("") + "</ul>";
    }
    for (var i = 0; i < QA.length; i++) if (QA[i].re.test(text)) return fr ? QA[i].fr : QA[i].en;
    return fr
      ? "Je peux répondre sur les compétences, projets, expériences, études, langues, disponibilités et contact de Rania. Vous pouvez aussi coller une offre d'emploi pour voir son adéquation."
      : "I can answer questions about Rania's skills, projects, experience, education, languages, availability and contact details. You can also paste a job description to see how well she fits it.";
  }

  root.RaniaFit = { analyse: analyse, reply: reply, isJobText: isJobText };
  if (typeof document === "undefined") return; // engine only (tests)

  // ---------- chat UI ----------
  var T = {
    en: {
      open: "Ask me or check a job fit", title: "Ask about Rania", sub: "Job fit checker and portfolio Q&A",
      hello: "Hi! I'm Rania's portfolio assistant. <b>Paste a job or internship description</b> and I'll estimate how well her profile fits it, or <b>ask me anything about her portfolio</b>: skills, projects, experience, education, languages or how to contact her.",
      placeholder: "Paste a job description or ask a question…", send: "Send", close: "Close",
      tryA: "Try: front-end internship ad", tryB: "Try: junior full-stack ad", tryC: "Try: IoT / AI engineer ad",
      q1: "What are her skills?", q2: "Show her projects", q3: "Is she available?",
      verdict: [[90, "Excellent fit"], [80, "Strong fit"], [65, "Good fit"], [50, "Partial fit"], [0, "Limited fit"]],
      skills: "Skills that match", partial: "Close experience", gaps: "Worth discussing", projects: "Relevant projects",
      exp: function (y) { return "The role asks for " + y + "+ years of experience; Rania graduated in 2026 with 18 months of freelance work."; },
      intern: "Internship or junior role: right at Rania's level, and she can start immediately.",
      web: "Web development is Rania's core field.",
      none: "I couldn't find specific requirements in that text. Paste the full job description (skills, tasks, profile) for a better estimate.",
      contact: "Contact Rania", disclaimer: "Automatic estimate based on Rania's CV. Runs in your browser; nothing is sent.",
      short: "Please paste a little more of the job description (at least a few lines)."
    },
    fr: {
      open: "Posez une question ou testez une offre", title: "Questions sur Rania", sub: "Adéquation à une offre et questions sur le portfolio",
      hello: "Bonjour ! Je suis l'assistant du portfolio de Rania. <b>Collez une offre d'emploi ou de stage</b> pour estimer l'adéquation de son profil, ou <b>posez une question sur son portfolio</b> : compétences, projets, expériences, études, langues ou contact.",
      placeholder: "Collez une offre ou posez une question…", send: "Envoyer", close: "Fermer",
      tryA: "Exemple : stage front-end", tryB: "Exemple : full-stack junior", tryC: "Exemple : ingénieur IoT / IA",
      q1: "Quelles sont ses compétences ?", q2: "Voir ses projets", q3: "Est-elle disponible ?",
      verdict: [[90, "Excellente adéquation"], [80, "Très bonne adéquation"], [65, "Bonne adéquation"], [50, "Adéquation partielle"], [0, "Adéquation limitée"]],
      skills: "Compétences correspondantes", partial: "Expérience proche", gaps: "À discuter", projects: "Projets pertinents",
      exp: function (y) { return "Le poste demande " + y + " ans d'expérience ou plus ; Rania est diplômée en 2026 avec 18 mois de freelance."; },
      intern: "Stage ou poste junior : exactement le niveau de Rania, disponible immédiatement.",
      web: "Le développement web est le domaine principal de Rania.",
      none: "Je n'ai pas trouvé d'exigences précises. Collez l'offre complète (compétences, missions, profil) pour une meilleure estimation.",
      contact: "Contacter Rania", disclaimer: "Estimation automatique basée sur le CV de Rania. Fonctionne dans votre navigateur ; rien n'est envoyé.",
      short: "Collez un peu plus de l'offre (au moins quelques lignes)."
    }
  };
  var SAMPLES = {
    tryA: "Front-end Developer Intern. We are looking for an intern to build responsive web interfaces with React and TypeScript, work from Figma designs, write unit tests and use Git. HTML, CSS and REST APIs. English required.",
    tryB: "Junior Full-Stack Developer. You will develop features with React, Node.js and Express, design REST APIs and MongoDB/SQL databases, use Docker and GitHub Actions, and work in an Agile Scrum team. French and English.",
    tryC: "IoT / AI Engineer. Design connected devices with Arduino and Raspberry Pi in C/C++, build computer vision prototypes in Python with OpenCV, integrate LLM APIs and automation workflows. 2 years of experience."
  };
  var lang = (document.documentElement.lang || "en").slice(0, 2) === "fr" ? "fr" : "en";
  var L = T[lang];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var launcher = document.createElement("button");
  launcher.type = "button"; launcher.className = "fit-launcher"; launcher.setAttribute("aria-haspopup", "dialog"); launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/></svg><span>' + L.open + "</span>";
  var panel = document.createElement("section");
  panel.className = "fit-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "false"); panel.setAttribute("aria-labelledby", "fitTitle");
  panel.innerHTML =
    '<header class="fit-head"><span class="fit-ava" aria-hidden="true">R</span><div><h2 id="fitTitle">' + L.title + '</h2><p>' + L.sub + '</p></div>' +
    '<button type="button" class="fit-x" aria-label="' + L.close + '">×</button></header>' +
    '<div class="fit-log" role="log" aria-live="polite"><div class="fit-msg bot">' + L.hello + '</div>' +
    '<div class="fit-try"><button type="button" data-q="q1">' + L.q1 + '</button><button type="button" data-q="q2">' + L.q2 + '</button><button type="button" data-q="q3">' + L.q3 + '</button>' +
    '<button type="button" data-s="tryA">' + L.tryA + '</button><button type="button" data-s="tryB">' + L.tryB + "</button></div></div>" +
    '<form class="fit-form"><label class="sr" for="fitText">' + L.placeholder + '</label><textarea id="fitText" rows="3" maxlength="8000" placeholder="' + L.placeholder + '"></textarea>' +
    '<button type="submit" class="fit-send">' + L.send + "</button></form>" +
    '<p class="fit-note">' + L.disclaimer + "</p>";
  document.body.appendChild(launcher); document.body.appendChild(panel);
  var log = panel.querySelector(".fit-log"), form = panel.querySelector(".fit-form"), ta = panel.querySelector("textarea");

  function open() { panel.hidden = false; launcher.setAttribute("aria-expanded", "true"); launcher.classList.add("is-open"); requestAnimationFrame(function () { panel.classList.add("on"); ta.focus(); }); }
  function close() { panel.classList.remove("on"); launcher.setAttribute("aria-expanded", "false"); launcher.classList.remove("is-open"); setTimeout(function () { panel.hidden = true; }, 200); launcher.focus(); }
  launcher.addEventListener("click", function () { panel.hidden ? open() : close(); });
  panel.querySelector(".fit-x").addEventListener("click", close);
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  function say(html, who) { var d = document.createElement("div"); d.className = "fit-msg " + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function chips(list, cls) { return '<ul class="fit-chips ' + cls + '">' + list.map(function (x) { return "<li>" + esc(x.id) + "</li>"; }).join("") + "</ul>"; }

  function answer(text) {
    var r = analyse(text), V = T[r.fr ? "fr" : lang];
    if (r.empty) return say(V.none, "bot");
    var label = V.verdict.filter(function (v) { return r.score >= v[0]; })[0][1];
    var html = '<div class="fit-score" style="--p:' + r.score + '"><div class="fit-ring"><strong>' + r.score + '%</strong></div><div><b>' + label + "</b>" +
      (r.isIntern && r.isWeb ? "<p>" + V.intern + "</p>" : r.isWeb && !r.isSenior ? "<p>" + V.web + "</p>" : "") +
      (r.years >= 3 && !r.isIntern ? "<p>" + V.exp(r.years) + "</p>" : "") + "</div></div>";
    if (r.matched.length || r.langs.length) html += "<h3>" + V.skills + "</h3>" + chips(r.matched.concat(r.langs.filter(function (l) { return l.has >= 1; })), "ok");
    if (r.partial.length) html += "<h3>" + V.partial + "</h3>" + chips(r.partial, "near");
    if (r.missing.length) html += "<h3>" + V.gaps + "</h3>" + chips(r.missing, "gap");
    if (r.projects.length) html += "<h3>" + V.projects + '</h3><ul class="fit-proj">' + r.projects.map(function (p) { return "<li>" + (p.url ? '<a href="' + p.url + '" target="_blank" rel="noopener">' + esc(p.name) + " ↗</a>" : esc(p.name)) + "</li>"; }).join("") + "</ul>";
    html += '<a class="fit-cta" href="mailto:raniabenalaaya@gmail.com?subject=' + encodeURIComponent(r.fr ? "Opportunité" : "Opportunity") + '">' + V.contact + " →</a>";
    say(html, "bot result");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = ta.value.trim();
    if (!text) return;
    say(esc(text.length > 220 ? text.slice(0, 220) + "…" : text), "me");
    ta.value = "";
    var typing = say('<span class="fit-dots" aria-label="…"><i></i><i></i><i></i></span>', "bot");
    // a job ad gets the fit analysis; anything else is answered as a question about the portfolio
    setTimeout(function () { typing.remove(); if (isJobText(text)) answer(text); else say(reply(text), "bot"); }, 650);
  });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  panel.querySelector(".fit-try").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-s], button[data-q]"); if (!b) return;
    ta.value = b.hasAttribute("data-s") ? SAMPLES[b.getAttribute("data-s")] : L[b.getAttribute("data-q")];
    form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit"));
  });
})(typeof window !== "undefined" ? window : globalThis);
