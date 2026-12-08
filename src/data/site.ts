/**
 * site.ts: everything on the homepage that isn't a project or a job.
 * Inline **bold** is supported in the strings marked "md".
 */
export const site = {
  name: 'Sai Mangipudi',
  url: 'https://saimangipudi.dev',
  description:
    'Sai Mangipudi: technical designer, tools engineer and game programmer. Tactics RPGs, terminal-native MMOs, custom engines and designer tooling.',
  email: 'thegeekskm101@gmail.com',

  nav: [
    { label: 'Current Work', href: '/#current' },
    { label: 'Shipped Titles', href: '/#previous' },
    { label: 'Work', href: '/#work' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ],

  hero: {
    greeting: 'Hello! I am Sai Mangipudi',
    titleLines: ['TECHNICAL DESIGNER/', 'DEVOPS ENGINEER'],
    // md
    paragraphs: [
      'I am a software developer who has **over 7 years of production experience** in all the facets of game development, ranging from the design fundamentals **(Level Design, Game Design, Tools Design)**, all the way to the software elements of game programming **(DevOps, Custom Engines, AI, and UI Libraries)**.',
    ],
    buttons: [
      { label: 'Github', href: 'https://github.com/TheGeekSKM' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mangopudding/' },
      { label: 'Resume', href: '/Resume_SaiMangipudi.pdf' },
      { label: 'CV', href: '/CV_SaiMangipudi.pdf' },
      { label: 'Email', href: 'mailto:thegeekskm101@gmail.com' },
    ],
  },

  sections: {
    current: {
      title: 'Current Work',
      // md
      lede: "What I'm building right now: my **MFA thesis**, a **terminal-native MMO** with its own engine, and a **murder mystery that lives in a Linux shell**.",
    },
    shipped: {
      title: 'Shipped Titles',
      lede: '**{count} shipped titles** and counting. These are the games I have worked on and seen through all the way to completion. I have worked on a variety of projects, ranging from Virtual Reality Games to Board Games, and everything in between.',
    },
    tools: {
      title: 'Tools & Experiments',
      lede: 'Languages, utilities and side quests. The smaller things that taught me the most.',
    },
  },

  about: {
    title: 'Quick Info About Me',
    // md
    paragraphs: [
      'Hey!! I am Sai Mangipudi. While I am quite adept in almost all facets of game creation, my main roles have always been as a **Game Programmer**, **Tools Developer**, or **Technical Designer**.',
      'I am currently pursuing an **MFA in Arts, Technology, and Emerging Communication at UT Dallas**, where I lead programming on my thesis game. I am proficient in **C#, C++, Java, Python, JavaScript/TypeScript**, with deep experience in **Game Engines** (Unity, Unreal, Godot, GameMaker) and **Frameworks** (.NET, MonoGame, Raylib, KaplayJS, PixiJS).',
      'Thanks to my education at the **University of Texas at Dallas**, I have shipped several games in a studio setting with teams of up to 40 developers, and I am now leading programming on my **MFA thesis game**.',
      "Lately I've been thinking hard about how game developers **credit their influences** and **disclose AI use**. Every project page on this site ends with an **AI & Credits** note saying what I made, what I used, and who inspired it.",
      'I also run a YouTube Channel called [MangoPudding](https://www.youtube.com/@mangopudding7245) where I post updates on my game development journey, along with other content related to game/film creation.',
    ],
    technologies: [
      ['Programming Languages', 'C#, C++, Java, Python, HTML/CSS, JavaScript/TypeScript'],
      ['Game Engines', 'Unity, Unreal, Godot, GameMaker Studio, Armory'],
      ['Frameworks & Runtimes', '.NET 10, ASP.NET, Avalonia, Roslyn, Node.js, XNA/MonoGame, Raylib, KaplayJS, PixiJS, PyGame'],
      ['DevOps & Version Control', 'Git, GitHub, GitLab, Gitea CI, Perforce, Docker'],
      ['3D Software', 'Maya, Blender'],
      ['Tools Development', 'Unity Editor Tooling (Odin), Maya & Blender Python APIs, Perforce CLI Tooling, PySide2/Qt'],
    ] as [string, string][],
    education: [
      {
        degree: 'Master of Fine Arts in Arts, Technology, and Emerging Communication',
        detail: 'University of Texas at Dallas · Aug 2024 – May 2027 (expected) · GPA 3.9',
      },
      {
        degree: 'Bachelor of Arts in Arts, Technology, and Emerging Communication',
        detail: 'University of Texas at Dallas · May 2024 · GPA 3.69',
      },
    ],
    coursework:
      'Computer Science I and II, Scripting for Games, Game Design, Game Production Laboratory, Virtual Reality Laboratory, Scripting for Animation Pipeline',
  },

  contact: {
    title: 'Contact Me',
    lede: 'Feel free to reach out to me! Regardless of whether you are starting a project, have business inquiries, or you want to tell me that my website is broken, I am always open to hearing from you! I will try to reach out as soon as possible!!',
  },

  socials: [
    { label: 'Github', href: 'https://github.com/TheGeekSKM', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mangopudding/', icon: 'linkedin' },
    { label: 'YouTube', href: 'https://www.youtube.com/@mangopudding7245', icon: 'youtube' },
    { label: 'Email', href: 'mailto:thegeekskm101@gmail.com', icon: 'mail' },
  ] as const,
};

/** Tiny inline-markdown renderer for **bold**, *italic*, `code` and [links](url) in site copy. */
export function inlineMd(src: string): string {
  const esc = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*|mailto:[^)\s]+)\)/g, (_m, t, h) => {
      const ext = /^https?:/.test(h);
      return `<a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    });
}
