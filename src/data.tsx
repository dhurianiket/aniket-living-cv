import { Experience, Project, PromptChip, Skill, Certification } from "./types";

export const skillsData: Skill[] = [
  {
    id: "s1",
    name: "Frontend UI/UX & Spatial Web",
    category: "AI / Development",
    description: "Building high-craft responsive web architectures with React 19, interactive geospatial maps, WebGL 3D scenes, smooth motion, and strict accessibility.",
    tools: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "MapLibre GL", "Three.js / Motion"],
    level: 94,
    tierLabel: "Systems Architect",
    relatedTopic: "anamika",
    relatedProjectId: "p6",
  },
  {
    id: "s2",
    name: "Edge Cloud & Backend Systems",
    category: "AI / Development",
    description: "Architecting serverless APIs, zero-leak AI gateways, real-time NoSQL ledgers, and hardened cloud deployments.",
    tools: ["Cloudflare Workers", "Firebase & Firestore", "Cloud Functions", "Google Cloud", "PHP & MySQL"],
    level: 88,
    tierLabel: "Production Cloud",
    relatedTopic: "aegis",
    relatedProjectId: "p1",
  },
  {
    id: "s3",
    name: "AI Generalist & Multi-Agent Systems",
    category: "AI / Development",
    description: "Orchestrating multi-agent workflows, grounded medical & enterprise retrieval, multimodal models, and zero-leak edge AI gateways.",
    tools: ["Google Gemini", "Vertex AI & Discovery Engine", "Claude (AWS Bedrock)", "NVIDIA NIM", "Multi-Agent Orchestration", "Vibe Coding"],
    level: 96,
    tierLabel: "Principal Orchestrator",
    relatedTopic: "aegis",
    relatedProjectId: "p1",
  },
  {
    id: "s9",
    name: "OTT Video & DRM Infrastructure",
    category: "Automation / Systems",
    description: "Enterprise video streaming CDN, Widevine/FairPlay DRM, ephemeral HMAC signed tokens, and TVOD payment pipelines.",
    tools: ["Bunny Stream CDN", "HLS / DASH", "MediaCage DRM", "Widevine & FairPlay", "Razorpay TVOD", "Capacitor Mobile"],
    level: 95,
    tierLabel: "Chief OTT Engineer",
    relatedTopic: "deoyani",
    relatedProjectId: "p0",
  },
  {
    id: "s4",
    name: "Application Security & Zero-Leak Edge",
    category: "Automation / Systems",
    description: "Zero-client-secret architecture, OWASP hardening, RS256 JWT edge verification, HMAC-SHA256 auth, and India DPDP-aligned isolation.",
    tools: ["OWASP / Web VAPT", "Zero-Leak Edge Proxies", "HMAC-SHA256 Auth", "RS256 JWT & CSP", "GitGuardian / CI Gates"],
    level: 90,
    tierLabel: "Zero-Trust Hardening",
    relatedTopic: "aegis",
    relatedProjectId: "p1",
  },
  {
    id: "s5",
    name: "Video Editing & Post-Production",
    category: "Multimedia / Design",
    description: "High-end cinematic video editing, 4K color grading, motion graphics, audio restoration, and theatrical mastering.",
    tools: ["Adobe Premiere Pro", "Adobe After Effects", "DaVinci Resolve 4K", "CBFC Mastering"],
    level: 95,
    tierLabel: "Senior Director",
    relatedTopic: "deoyani",
    relatedProjectId: "p2",
  },
  {
    id: "s6",
    name: "Graphic Design & Animation",
    category: "Multimedia / Design",
    description: "Crafting compelling visual narratives, editorial brand systems, motion reels, and vector graphics.",
    tools: ["Adobe Photoshop", "Adobe Illustrator", "Motion Design"],
    level: 90,
    tierLabel: "Visual Craft",
    relatedProjectId: "p2",
  },
  {
    id: "s7",
    name: "3D Modeling & Dioramas",
    category: "Multimedia / Design",
    description: "Creating 3D environments, custom Blender diorama assets for interactive web platforms, and visual effects.",
    tools: ["Blender 3D", "Cinema 4D", "3D Web Pipelines"],
    level: 85,
    tierLabel: "Spatial 3D Artist",
    relatedTopic: "anamika",
    relatedProjectId: "p6",
  },
  {
    id: "s8",
    name: "Growth & Digital Strategy",
    category: "Marketing / Growth",
    description: "Content distribution, search engine architecture, omni-channel launches, and multi-channel audience scaling.",
    tools: ["YouTube Studio", "Technical SEO", "Digital Marketing", "Analytics"],
    level: 88,
    tierLabel: "Full-Funnel Scale",
    relatedProjectId: "p3",
  },
];

export const experienceData: Experience[] = [
  {
    id: "e1",
    role: "Founder & Lead Architect",
    company: "Aegis Health AI",
    location: "India • aegishealthai.co.in",
    duration: "May 2026 - Present",
    highlights: [
      "Founded and shipped Aegis Health AI v2.1 live in production (aegishealthai.co.in) — a clinical-grade health intelligence & diagnostic copilot transforming complex medical lab reports and longitudinal biomarkers into structured 3-Tier SBAR insights.",
      "Earned official startup admission and cloud backing from the NVIDIA Inception Program (Nov 2026), Google for Startups Cloud Program (Nov 2026), and AWS Activate (Jun 2026).",
      "Engineered Spotlight Clinical Protocol Search (Cmd+K) via Google Cloud GenAI App Builder / Discovery Engine, autonomous multi-agent reasoning on Vertex AI (Gemini, Claude via AWS Bedrock, NVIDIA NIM), and an NLM RxNorm drug-interaction matrix.",
      "Hardened security with a zero-leak Cloudflare Edge AI Gateway (RS256 Firebase JWT verification, zero client-side API keys, automated CI secret guards) and India DPDP Act 2023 per-user Firestore isolation."
    ],
    icons: ["nvidia", "google", "aws"],
    link: "https://aegishealthai.co.in",
  },
  {
    id: "e2",
    role: "Chief Architect, Lead OTT Systems Engineer & Sr. Video Editor",
    company: "Deoyani Movies Pvt Ltd",
    location: "Mumbai, India • deoyanimovies.com",
    duration: "Jun 2024 - Present",
    highlights: [
      "Architected, developed, and launched the official Deoyani Movies OTT streaming portal (deoyanimovies.com) powered by React 19, Firebase Firestore, Capacitor Mobile, and Bunny Stream encrypted CDN.",
      "Engineered TVOD pay-per-movie monetization (₹25 / 72-hour rental) and VIP cinema passes with live Razorpay gateway integration, cryptographic HMAC-SHA256 webhook verification, and idempotent ledgering.",
      "Constructed zero-trust anti-piracy defenses: ephemeral HMAC-SHA256 signed playback tokens (10m TTL), Shaka Multi-DRM (Widevine L3/L1 & Apple FairPlay cbcs CENC), 30s sliding session concurrency locks (2-device cap), and mobile app-switcher privacy blanking.",
      "Integrated multilingual Google Cloud / Gemini AI concierge for smart catalog discovery, studio trivia, and conversational support across Marathi, Hindi, and English.",
      "Directed end-to-end post-production, 4K DaVinci Resolve color grading, audio restoration, and trailer editing for landmark films (Matru Devo Bhavah, Bindhast, Chimani Pakhar), scaling digital reach via YouTube SEO."
    ],
    icons: ["google", "aws"],
    link: "https://www.deoyanimovies.com",
  },
  {
    id: "e5",
    role: "Product Architect, Full-Stack AI Engineer & Operations Lead",
    company: "Anamika Tours",
    location: "Mumbai, India • anamikatours.com",
    duration: "Jan 2018 - Present",
    highlights: [
      "Architected and launched the Anamika Tours quiet-luxury digital travel platform (anamikatours.com) in 2026 on React 19, Vite, Tailwind CSS v4, Cloudflare Pages, and a hardened Cloudflare Edge Worker.",
      "Built a multilingual AI Travel Concierge (English, Hindi/Hinglish, Marathi), collaborative Family Trip Rooms, transparent INR/GST/TCS pricing breakdown, interactive MapLibre & Blender 3D visuals, and an India DPDP-aligned Traveler Vault.",
      "Directed cross-state expedition logistics, senior-comfort sacred pilgrimage circuits, group tour operations, and contingency planning since 2018."
    ],
    icons: ["cloudflare", "google"],
    link: "https://anamikatours.com",
  },
  {
    id: "e3",
    role: "Sr. Video Editor & Content Manager",
    company: "Shelax Worldwide FZE",
    location: "Dubai - UAE, Virtual",
    duration: "Dec 2021 - May 2024",
    highlights: [
      "Edited commercial music videos and directed audio spectral restoration across global Middle Eastern and South Asian releases.",
      "Managed app content pipelines, localization subtitles, and transcription workflows.",
      "Deployed and managed high-bitrate media assets on AWS cloud infrastructure for global distribution."
    ],
    icons: ["aws"]
  },
  {
    id: "e4",
    role: "Video Making/Editing Intern",
    company: "Anti Corona Task Force",
    location: "Delhi, Virtual",
    duration: "May 2021 - Aug 2021",
    highlights: [
      "Transformed raw field footage shot by film crews and directors into cohesive humanitarian documentaries and public medical awareness campaigns.",
      "Executed script-to-screen editorial assembly, motion graphics integration, and broadcast finishing."
    ]
  }
];

export const projectsData: Project[] = [
  {
    id: "p1",
    title: "Aegis Health AI",
    shortDesc: "Clinical-grade multi-agent health intelligence platform (v2.1 Live).",
    problem: "Patients and families struggle to decode jargon-heavy lab reports, track biomarker trajectories, check drug interactions, and access verified clinical guidelines without anxiety.",
    solution: "Built a live production platform combining Spotlight Clinical Protocol Search (Google Cloud Discovery Engine), autonomous multi-agent reasoning (Vertex AI, Gemini, Claude via AWS Bedrock, NVIDIA NIM), 3-Tier SBAR progressive disclosure, NLM RxNorm interaction matrix, and a zero-leak Cloudflare Edge AI Gateway with India DPDP isolation.",
    result: "Live 24/7 at aegishealthai.co.in — officially accepted into NVIDIA Inception (Nov 2026), Google for Startups Cloud Program (Nov 2026), and AWS Activate (Jun 2026).",
    tools: ["React 19", "Cloudflare Edge", "Vertex AI & Gemini", "Discovery Engine", "NVIDIA NIM", "Firebase", "DPDP Security"],
    category: "Full-Stack AI",
    link: "https://aegishealthai.co.in",
    accent: "cyan",
    metricBadge: "3x Program Backed · v2.1 Live",
    relatedTopic: "aegis",
  },
  {
    id: "p0",
    title: "Deoyani Movies OTT Platform",
    shortDesc: "Enterprise Web & Mobile OTT Streaming Architecture.",
    problem: "Regional film production houses suffer from opaque 3rd-party aggregator rev-shares, video piracy, and lack of direct audience monetization.",
    solution: "Engineered a production-grade Web/Mobile OTT platform featuring Bunny Stream encrypted CDN delivery, live Razorpay TVOD (₹25/72hr) & VIP cinema passes, Zero-Trust expiring HMAC tokens, Multi-DRM (Widevine/FairPlay cbcs), 30s sliding concurrency locks, and an integrated multilingual Gemini AI concierge.",
    result: "Live in production at deoyanimovies.com, monetizing premier banner catalog films (Bindhast, Matru Devo Bhavah, Chimani Pakhar) with sub-second time-to-first-frame and zero-piracy stream protection.",
    tools: ["React 19", "Bunny Stream CDN", "Multi-DRM", "Razorpay TVOD", "Firebase Firestore", "Google Gemini", "Capacitor Mobile"],
    category: "Full-Stack Media",
    link: "https://www.deoyanimovies.com",
    accent: "gold",
    metricBadge: "Multi-DRM · 2-Device Mutex",
    relatedTopic: "deoyani",
  },
  {
    id: "p6",
    title: "Anamika Tours",
    shortDesc: "Quiet-Luxury AI travel & pilgrimage platform across India & global hubs.",
    problem: "Multi-generational Indian families and senior pilgrims face cluttered OTA portals, opaque hidden fees, and zero dietary or pacing clarity when planning domestic and budget-luxury international tours.",
    solution: "Architected an editorial quiet-luxury web platform with 3 curated pillars (India Beauty, Sacred Pilgrimage Luxury, Foreign Trending), a multilingual EN/HI/MR Edge AI Concierge on Cloudflare Workers, interactive MapLibre maps & Blender 3D dioramas, collaborative Family Trip Rooms, transparent INR/GST/TCS math, and a DPDP-aligned Traveler Vault.",
    result: "Shipped live at anamikatours.com with zero client-side secret exposure, first-party Firebase Auth reverse proxy, and sub-180 KB initial JS payload.",
    tools: ["React 19", "Cloudflare Workers & Pages", "Edge Gemini AI", "MapLibre GL", "Blender 3D", "Firebase Auth", "Tailwind CSS v4"],
    category: "Full-Stack AI",
    link: "https://anamikatours.com",
    accent: "emerald",
    metricBadge: "3-Lang Edge AI · Blender 3D",
    relatedTopic: "anamika",
  },
  {
    id: "p5",
    title: "ArthaDesk",
    shortDesc: "Offline-first distributor billing & inventory ERP.",
    problem: "FMCG wholesalers in rural and semi-urban regions face frequent connectivity drops that make cloud-only billing systems unreliable and slow.",
    solution: "Designed an offline-first desktop billing & inventory management application built with Electron, React, and an embedded local SQLite database with background cloud synchronization.",
    result: "Enabled uninterrupted, zero-downtime billing and stock reconciliation for wholesalers regardless of internet stability.",
    tools: ["Electron", "React", "Local SQLite DB", "Tailwind CSS", "Cloud Run"],
    category: "Systems",
    link: "https://arthadesk-distributor-billing-management-software-896741049937.asia-southeast1.run.app/",
    accent: "violet",
    metricBadge: "Zero-Downtime SQLite ERP",
  },
  {
    id: "p2",
    title: "Cinematic 4K Theatrical Showreel",
    shortDesc: "High-end theatrical post-production & 4K mastering portfolio.",
    problem: "Film banners and global brands needed theatrical-grade 4K remastering, color science, and high-retention visual storytelling to stand out across cinemas and digital channels.",
    solution: "Directed 4K DaVinci Resolve color grading, spectral audio restoration, motion title systems, CBFC-compliant masters, and promotional trailers.",
    result: "Delivered landmark Marathi, Hindi, and Bhojpuri film masters and secured multi-year creative retainers across Mumbai and Dubai.",
    tools: ["DaVinci Resolve 4K", "Premiere Pro", "After Effects", "CBFC Mastering"],
    category: "Creative",
    accent: "gold",
    metricBadge: "4K ACES · 5+ Yrs Studio Lead",
  },
  {
    id: "p3",
    title: "SEO & Omni-Channel Growth Engine",
    shortDesc: "Organic traffic acceleration & automated launch media pipelines.",
    problem: "Production houses and early startups plateaued in competitive search rankings, YouTube discoverability, and consistent multi-platform publishing.",
    solution: "Implemented technical SEO, metadata systems, YouTube Studio optimization, and programmatic multi-format launch asset pipelines.",
    result: "Delivered sustained uplift in organic impressions, multi-channel subscriber growth, and rapid product launch velocity.",
    tools: ["Technical SEO", "YouTube Studio", "Google Analytics", "Launch Automation"],
    category: "Growth",
    accent: "cyan",
    metricBadge: "Programmatic Launch Ops",
  }
];

export const assistantPrompts: PromptChip[] = [
  {
    id: "a_who_is_aniket",
    text: "Who is Aniket Dhuri?",
    response: ""
  },
  {
    id: "a_aegis",
    text: "Tell me about Aegis Health AI",
    response: ""
  },
  {
    id: "a_milestones",
    text: "Startup Milestones",
    response: ""
  },
  {
    id: "a_anamika",
    text: "What is Anamika Tours?",
    response: ""
  },
  {
    id: "a_deoyani",
    text: "What is Deoyani Movies OTT?",
    response: ""
  },
  {
    id: "a_drm",
    text: "How does the OTT DRM work?",
    response: ""
  },
  {
    id: "a_security",
    text: "How is this site secured?",
    response: ""
  },
  {
    id: "a_ai_generalist",
    text: "What is an AI Generalist?",
    response: ""
  },
  {
    id: "a_arthadesk",
    text: "What is ArthaDesk?",
    response: ""
  },
  {
    id: "a_creative",
    text: "What creative work has he done?",
    response: ""
  },
  {
    id: "a_resume",
    text: "Download Resume",
    response: ""
  }
];

export const certificationsData: Certification[] = [
  {
    id: "c1",
    name: "Digital Marketing",
    issuer: "Internshala Trainings",
    duration: "Sep 2021 - Oct 2021",
    score: "63%",
    details: "Building Web Presence, SEO, Digital Advertising with Google Ads, Social Media Marketing, Email Marketing, Inbound Marketing.",
    icon: "marketing"
  },
  {
    id: "c2",
    name: "Programming With Python",
    issuer: "Internshala Trainings",
    duration: "May 2021 - Jun 2021",
    score: "78%",
    details: "Principles of Object-oriented Programming (OOP), Connecting to SQLite Database, Developing a GUI with PyQT.",
    icon: "code"
  },
  {
    id: "c3",
    name: "Internship & Job Preparation",
    issuer: "Internshala Trainings",
    duration: "Apr 2021 - May 2021",
    score: "90%",
    details: "Getting Started with the Job Hunt, Building up your Gears and Going at the Front.",
    icon: "briefcase"
  },
  {
    id: "c4",
    name: "Web Development",
    issuer: "Internshala Trainings",
    duration: "Mar 2021 - Apr 2021",
    score: "63%",
    details: "HTML & CSS, Bootstrap, SQL and PHP.",
    icon: "web"
  },
  {
    id: "c5",
    name: "Ethical Hacking",
    issuer: "Internshala Trainings",
    duration: "Mar 2021 - Apr 2021",
    score: "61%",
    details: "Basics of Information Security and Computer Networking, Information Gathering, Web VAPT, OWASP and SQL Injections.",
    icon: "shield"
  },
  {
    id: "c6",
    name: "Master Adobe Illustrator",
    issuer: "Udemy",
    duration: "Mar 2021 - May 2021",
    details: "Advanced Illustrator tools and techniques, custom typography, design graphics, drawing from images.",
    icon: "design"
  },
  {
    id: "c7",
    name: "Animation",
    issuer: "Internshala Trainings",
    duration: "Mar 2021 - Apr 2021",
    score: "82%",
    details: "Main Features of After Effects, Animation Foundations, Working in 3D, Integration with Other Applications.",
    icon: "video"
  },
  {
    id: "c8",
    name: "Advance Video Editing",
    issuer: "Editor Squad Media Pvt Ltd",
    duration: "Jan 2020 - Mar 2020",
    details: "Essentials of Video Shooting and Editing, Premiere Pro, Audio Editing, and Green Screen Editing & Exporting.",
    icon: "video"
  }
];
