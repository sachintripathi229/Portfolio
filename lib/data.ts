/**
 * Single source of truth for every personal fact on the site.
 *
 * Sources:
 *   [R] = Sachin_Tripathi_Resume.pdf (primary source for personal / academic details)
 *   [G] = github.com/sachintripathi229 (public repositories, READMEs and source code)
 *
 * Nothing here is invented. If a fact is not in one of the sources above, it is not on the site.
 */

export const profile = {
  name: "Sachin Tripathi",
  shortName: "SACHIN",
  // Hero role line as supplied by Sachin in the project brief.
  role: "Full-Stack Developer | Creative Developer",
  tagline: "Building digital experiences through code, creativity and technology.",
  location: "Chennai, Tamil Nadu", // [R]
  email: "sachintripathi229@gmail.com", // [R]
  resume: "/Sachin_Tripathi_Resume.pdf",
};

export const links = {
  github: "https://github.com/sachintripathi229", // [R][G]
  linkedin: "https://www.linkedin.com/in/sachin-tripathi-485884366", // [R]
  codeforces: "https://codeforces.com/profile/championofsrm", // [R]
};

export const about = {
  // [R] Professional summary, rewritten in first person without adding claims.
  intro:
    "I'm a second-year Computer Science and Engineering student at SRM Institute of Science and Technology in Chennai.",
  body: [
    "I write in C, C++, Python and Java, and I've built projects across the stack: web front-ends, a Node.js and Supabase back-end, and cross-platform mobile apps in Flutter.",
    "Most of my practice goes into data structures and algorithms. I've solved 200+ problems on platforms like LeetCode and Codeforces, and that habit of breaking problems down shapes how I build software.",
  ],
  interests: [
    "Software engineering",
    "Analytical problem-solving",
    "Building practical applications",
    "Backend development", // [G] profile README: "Currently learning … Backend Development"
  ],
  facts: [
    { value: "8.98", label: "CGPA / 10" }, // [R]
    { value: "200+", label: "DSA problems solved" }, // [R]
    { value: "2029", label: "Expected graduation" }, // [R]
  ],
};

export type Project = {
  slug: string;
  name: string;
  kind: string;
  description: string;
  features: string[];
  stack: string[];
  repo?: string;
  repoNote?: string;
  live?: string;
  visual:
    | { type: "screenshot"; src: string; width: number; height: number; alt: string; caption: string }
    | { type: "abstract"; variant: "split" | "rings"; caption: string };
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "splitmint",
    name: "SplitMint",
    kind: "Expense management · Full-stack web",
    // [R] — repository is not public, so no link and no screenshot.
    description:
      "A full-stack application that takes the friction out of splitting shared bills and keeping track of who owes what.",
    features: [
      "Divide shared expenses between people",
      "Track pending balances",
      "Monitor monthly spending",
      "AI-powered monthly spending analysis",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "Supabase"],
    repoNote: "Repository is not public",
    visual: {
      type: "abstract",
      variant: "split",
      caption: "Abstract illustration of expenses splitting into balances — not a screenshot",
    },
    accent: "#9fd8c4",
  },
  {
    slug: "merge512",
    name: "Merge512",
    kind: "Puzzle game · Flutter",
    // [R][G] README + lib/ source
    description:
      "A 2048-inspired puzzle game for mobile where you merge matching number tiles on a 4×4 board to reach the 512 tile.",
    features: [
      "Swipe gestures to slide and merge tiles", // game_board.dart (GestureDetector)
      "Score tracking with a persistent best score", // storage_service.dart (shared_preferences)
      "Undo the last move", // game_provider.dart undo()
      "Sound effects for swipes, merges, wins and losses", // sound_service.dart + assets/sounds
      "Light and dark themes", // theme_provider.dart
    ],
    stack: ["Flutter", "Dart", "Provider", "shared_preferences", "audioplayers"],
    repo: "https://github.com/sachintripathi229/Merge512",
    visual: {
      type: "screenshot",
      src: "/merge512-screenshot.webp",
      width: 1600,
      height: 992,
      alt: "Merge512 game screen showing the 512 title, score and best score cards, and a 4 by 4 tile board",
      caption: "Screenshot from the repository (flutter_01.png)",
    },
    accent: "#e9d8b8",
  },
  {
    slug: "perfect-day",
    name: "Perfect Day",
    kind: "Productivity · Flutter",
    // [R][G] README + lib/ source
    description:
      "A productivity app for planning the day — turning a busy schedule into a clear list of tasks and visible progress.",
    features: [
      "Daily, weekly and monthly views", // home_screen.dart bottom navigation
      "Add, edit, complete and delete tasks", // task_provider.dart
      "Progress rings for daily completion", // widgets/apple_health_ring.dart, circular_progress.dart
      "Tasks saved locally on the device", // utils/storage_helper.dart (shared_preferences)
    ],
    stack: ["Flutter", "Dart", "Provider", "shared_preferences"],
    repo: "https://github.com/sachintripathi229/perfect_day",
    visual: {
      type: "abstract",
      variant: "rings",
      caption: "Abstract illustration of daily progress rings — not a screenshot",
    },
    accent: "#a9c7ff",
  },
];

export type SkillGroup = { title: string; items: string[] };

// Only categories with verified entries are shown. No AI/ML group: nothing in the
// resume or repositories lists an AI/ML skill.
export const skillGroups: SkillGroup[] = [
  { title: "Programming Languages", items: ["C", "C++", "Python", "Java", "Dart", "JavaScript"] }, // [R]; Dart [R][G]
  { title: "Frontend & Mobile", items: ["HTML", "CSS", "JavaScript", "Flutter"] }, // [R][G]
  { title: "Backend", items: ["Node.js"] }, // [R]
  { title: "Databases", items: ["Supabase"] }, // [R]
  { title: "Tools & Platforms", items: ["Git", "GitHub"] }, // [G] profile README
  { title: "Core CS", items: ["Data Structures & Algorithms", "OOP", "Operating Systems", "DBMS", "Computer Networks"] }, // [R]
];

export type JourneyItem = {
  stage: string;
  title: string;
  place?: string;
  detail: string;
  icon: "school" | "grad" | "build" | "target" | "now";
};

// The sources give no start dates, so stages are shown instead of invented years.
export const journey: JourneyItem[] = [
  {
    stage: "School",
    title: "Class 10 & Class 12",
    place: "Jawahar Navodaya Vidyalaya",
    detail: "Class 10: 86%. Class 12: 77.4%.",
    icon: "school",
  },
  {
    stage: "University",
    title: "B.Tech, Computer Science and Engineering",
    place: "SRM Institute of Science and Technology, Chennai",
    detail: "Currently in second year, CGPA 8.98/10. Expected graduation 2029.",
    icon: "grad",
  },
  {
    stage: "Problem solving",
    title: "200+ DSA problems",
    place: "LeetCode · Codeforces",
    detail: "Consistent practice in algorithmic thinking across competitive programming platforms.",
    icon: "target",
  },
  {
    stage: "Building",
    title: "Merge512 & Perfect Day",
    place: "Flutter · Dart",
    detail: "Two cross-platform mobile apps: a 2048-style puzzle game and a daily planner, both public on GitHub.",
    icon: "build",
  },
  {
    stage: "Building",
    title: "SplitMint",
    place: "Node.js · Supabase",
    detail: "A full-stack expense-splitting app with balance tracking and AI-powered monthly spending analysis.",
    icon: "build",
  },
  {
    stage: "Now",
    title: "Learning & shipping",
    detail: "Deepening DSA, advanced Java and backend development while building new projects.",
    icon: "now",
  },
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;
