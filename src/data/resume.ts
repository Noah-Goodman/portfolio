export interface ResumeEntry {
  /** The file name in src/content/projects. */
  id: string;
  title: string;
  /** Company, or the tools used for a project. */
  detail: string;
  place?: string;
  dates: string;
  points: string[];
}

export const contact = [
  { label: "noahgoodman38@gmail.com", href: "mailto:noahgoodman38@gmail.com" },
  { label: "linkedin.com/in/noahgoodman2", href: "https://www.linkedin.com/in/noahgoodman2/" },
  { label: "github.com/Noah-Goodman", href: "https://github.com/Noah-Goodman" },
];

export const education = {
  school: "Emory University",
  place: "Atlanta, GA",
  degree: "Bachelor of Science, Computer Science",
  minor: "Minor, Economics",
  dates: "Expected May 2027",
  gpa: "GPA: 3.7/4.0",
};

export const experience: ResumeEntry[] = [
  {
    id: "saikawa-lab", title: "Machine Learning Research Assistant - MACAI", detail: "Saikawa Lab", place: "Atlanta, GA", dates: "September 2025 – Present",
    points: [
      "Built a Python pipeline to preprocess air-quality data from 5 sites across 6 species, train scikit-learn models to correct low-cost QuantAQ sensors against EPA reference-monitor measurements, and visualize results using Plotnine",
      "Benchmarked 6 regression models using 5-fold cross-validation; tuned hyperparameters through grid and randomized search, evaluated performance using RMSE, MSE, and R², and presented findings to Atlanta communities",
    ],
  },
  {
    id: "sofset", title: "Full-Stack Software Engineer", detail: "SOFSET", place: "Remote", dates: "June 2026 – August 2026",
    points: [
      "Built an admin dashboard for an 8,000+ user email waitlist, integrating referral analytics and downloadable data; validated referrals across 380+ referring users to prevent 115 fraudulent referral awards",
      "Automated sign-up email workflows by integrating Supabase Edge Functions with Klaviyo",
    ],
  },
  {
    id: "pinned-social", title: "iOS Developer Intern", detail: "Pinned Social", place: "Remote", dates: "February 2026 – May 2026",
    points: [
      "Built a SwiftUI sticker-creation flow using Apple Vision to extract photo subjects on-device",
      "Implemented real-time friend-status updates with Supabase Realtime and Swift Concurrency, batching updates and closing subscriptions on sign-out",
    ],
  },
  {
    id: "soundscape", title: "Software Engineer Intern", detail: "Soundscape", place: "New York City, NY", dates: "January 2025 – December 2025",
    points: [
      "Developed and shipped React Native production features through the App Store, collaborating with the founding team to prototype and iterate on product functionality",
      "Reworked the album-matching service to match hundreds of albums across music services",
      "Built and deployed a React analytics dashboard with a Django backend deployed on Google App Engine",
    ],
  },
];

export const projects: ResumeEntry[] = [
  {
    id: "trny", title: "Trny", detail: "React Native, Expo Router, Convex, Cloudflare Workers", dates: "September 2026 – Present",
    points: [
      "Built a tournament-management app with React Native and Expo Router, supporting tournament creation, result reporting, and live brackets with role-based permissions for cheating prevention and admin moderation",
      "Automated builds with a CI/CD pipeline through Cloudflare Workers' GitHub integration",
    ],
  },
  {
    id: "earlybird", title: "EarlyBird", detail: "SwiftUI, TypeScript, Express, MongoDB", dates: "October 2025 – Present",
    points: [
      "Built a SwiftUI productivity app for planning and logging morning tasks, with timezone-aware streaks, friend and global leaderboards, infinite scrolling, private profiles with follow requests, and APNs reminders",
      "Developed a REST API with 25+ endpoints, Auth0 JWT authentication, and MongoDB aggregation pipelines for leaderboard rankings and multi-collection queries",
    ],
  },
];

export const skills = [
  { group: "Languages", items: ["JavaScript", "TypeScript", "HTML", "CSS", "Swift", "Python", "C", "Java"] },
  { group: "Frameworks and Libraries", items: ["React", "React Native", "Astro", "Tailwind CSS", "Node.js", "Express", "Django", "SwiftUI", "Apple Vision"] },
  { group: "Tools & Platforms", items: ["Git", "GitHub", "PostgreSQL", "MongoDB", "Supabase", "Auth0", "AWS", "Google Cloud", "Cloudflare Workers", "Convex", "Vercel", "Postman"] },
];
