export type Quest = {
  title: string;
  about: string;
  role: string;
  stack: string;
  links?: { label: string; href: string }[];
};

export const mainQuest: Quest = {
  title: "sAIyaw",
  about:
    "A mobile app that uses AI to check hand movements and steps in Filipino folk dances. My thesis project.",
  role: "Main developer",
  stack: "Flutter, Laravel, Python",
};

export const partyQuests: Quest[] = [
  {
    title: "BISU Payroll System",
    about: "Payroll for the university.",
    role: "Team project",
    stack: "Next.js, Laravel, MySQL",
  },
  {
    title: "TOMaNS",
    about: "Travel order management and notifications.",
    role: "Contributor. University project, owned by BISU",
    stack: "JavaScript",
  },
  {
    title: "7S Survey System",
    about: "Survey platform with a mobile app.",
    role: "Contributor. My classmates' project, owned by BISU",
    stack: "Expo, Laravel",
  },
  {
    title: "BARMMHRS",
    about: "Mobile survey system.",
    role: "Team project",
    stack: "Expo, React Native",
  },
  {
    title: "Motor Parts E-Commerce",
    about: "Online shop for motor parts.",
    role: "Team project",
    stack: "Next.js, Laravel",
  },
];

export const soloQuests: Quest[] = [
  {
    title: "Edokuro",
    about:
      "My Roblox games: a co-op horror game and an anime RPG, both in development. Made with a lot of AI help.",
    role: "Idea, design and testing",
    stack: "Roblox, AI tools",
    links: [{ label: "Visit Edokuro", href: "https://github.com/edokuro" }],
  },
  {
    title: "STI Awareness Hub",
    about: "A health information website.",
    role: "Developer",
    stack: "React, TypeScript",
    links: [
      {
        label: "Open the site",
        href: "https://health-wise-4fdeefda-8567-48d4.vercel.app",
      },
      {
        label: "See the code",
        href: "https://github.com/edilberto07/STI-Awareness-Hub",
      },
    ],
  },
  {
    title: "RPG Game",
    about: "A small 2D pixel art adventure.",
    role: "Developer",
    stack: "Godot",
  },
  {
    title: "Insect Bot",
    about: "A small walking robot.",
    role: "Builder",
    stack: "Arduino, C++",
  },
  {
    title: "Real Estate Website",
    about: "A property website.",
    role: "Developer",
    stack: "PHP",
  },
];

export const gear = [
  {
    title: "Equipped",
    note: "I use these the most",
    level: 3,
    items: ["JavaScript", "TypeScript", "React", "Next.js", "PHP", "Laravel", "MySQL"],
  },
  {
    title: "In my bag",
    note: "I've used these in projects",
    level: 2,
    items: ["Flutter", "Dart", "React Native", "Expo", "Node.js"],
  },
  {
    title: "Still training",
    note: "I know the basics",
    level: 1,
    items: ["Python", "C++", "Java", "Godot", "Arduino"],
  },
];

export const EMAIL = "kentedilbert.tasic1@gmail.com";

export const contacts = [
  { label: "GitHub", href: "https://github.com/edilberto07" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/kent-edilbert-tasic-a19a52458/",
  },
  { label: "Facebook", href: "https://www.facebook.com/kent.tasic.5/" },
];
