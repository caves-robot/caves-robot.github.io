/* Publication settings. Edit this file and refresh. No build step.
   Use web URLs or paths relative to index.html. Keep quotation marks around text. */
(() => {
  const title = 'CAVES';
  const subtitle = 'Co-Evolving Agents and VLA Policies for Experience-Driven Robot Self-Improvement';
  const venue = 'Preprint';  // Set to '' to hide the badge.

  const authors = [
    { name: 'Shangbin Xie', affiliations: [1], url: '', equal: true },
    { name: 'Jiabao Lu',    affiliations: [1], url: '', equal: true },
    { name: 'Yanyun Li',    affiliations: [1], url: '' },
    { name: 'Rukai Guo',    affiliations: [1], url: '' },
    { name: 'Xiangli Nie',  affiliations: [1], url: '', corresponding: true },
    { name: 'Qinglai Wei',  affiliations: [1], url: '' },
    { name: 'Hongbo Li',    affiliations: [2], url: '' }
  ];
  const institutions = [
    { id: 1, name: 'Institute of Automation, Chinese Academy of Sciences', url: '' },
    { id: 2, name: 'Geek+', url: '' }
  ];

  window.CAVES_CONFIG = {
    title, subtitle, venue, authors, institutions,
    description: 'A robot learns from its own attempts. Explore five rounds of co-evolution, held-out simulation tests and physical UR5 demonstrations.',
    // Paragraphs from the manuscript abstract, with mathematical subscripts in Unicode.
    abstract: [
      `Existing robot policies can perform diverse manipulation tasks, yet reliable execution remains challenging when operating conditions change or when learned skills must be chained for long-horizon tasks. To achieve policy self-improvement, a robot must discover its own weaknesses and use accumulated experience to guide both subsequent learning and task design. We introduce ${title}, an experience-driven self-improvement framework that couples autonomous task design with the co-evolution of agents and vision-language-action (VLA) policies to improve subtask planning and action execution.`,
      `${title} coordinates an execution agent, a recovery agent and a curriculum agent around a trainable VLA. During each round, the execution agent converts high-level goals into subtask instructions for the VLA and adapts them as execution unfolds. An automated annotation module segments rollouts by subtask, localizes failure onset and attributes failures to execution decisions or VLA execution. The recovery agent then selects a takeover state from these annotations, and a programmatic teacher provides corrective continuation demonstrations. The curriculum agent uses accumulated outcomes and failure diagnoses to design retest and probe tasks that revisit observed weaknesses and expose hidden ones. At the end of each evolution round, the execution agent consolidates its decision experience, and the VLA is fine-tuned on subtask-annotated segments from successful autonomous rollouts and teacher recovery demonstrations.`,
      `After five evolution rounds, ${title} improves autonomous success from 42.50% for the initial π₀ policy to 93.27% on the intermediate evaluation set. On the held-out final evaluation set, ${title} achieves 91.31% autonomous success across original and perturbed conditions, exceeding the strongest baseline, π₀.₅, by 15.60 percentage points. The evolved system achieves 84% success on unseen long-horizon compositions, while three rounds of evolution in reconstructed simulation yield 92.22% real-world success.`
    ],
    links: {
      paper: '',                                      // Add arXiv PDF URL once published; until then opens abstract.
      arxiv: '',                                      // Add https://arxiv.org/abs/... once published.
      code: 'https://github.com/caves-robot/CAVES',   // Code repository (Coming soon).
      supplementary: '',                              // Falls back to the local annotated video chapters.
      bibtex: '#citation'                             // Or a hosted .bib file.
    },
    heroVideo: './assets/videos/caves_hero_teaser.mp4',
    heroPoster: './assets/images/caves_hero_poster.png',
    fullVideo: '',           // Optional URL of the full supplementary film.
    socialImage: './assets/images/og-cover.png',
    // Update eprint / archivePrefix once the arXiv identifier is assigned.
    bibtex: `@misc{xie2026caves,
  title  = {{${title}}: ${subtitle}},
  author = {${authors.map(a => a.name).join(' and ')}},
  year   = {2026},
  url    = {https://caves-robot.github.io/}${venue ? ',\n  note   = {' + venue + '}' : ''}
}`
  };
})();
