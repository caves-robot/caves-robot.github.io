/* Publication settings. Edit this file and refresh. No build step.
   Use web URLs or paths relative to index.html. Keep quotation marks around text. */
(() => {
  const title = 'CAVES';
  const subtitle = 'Co-Evolving Agents and VLA Policies for Experience-Driven Robot Self-Improvement';
  const venue = 'CVPR 2027 · Under Review';  // Set to '' to hide the badge.

  const authors = [
    { name: 'Author One',   affiliations: [1],    url: '', equal: true },
    { name: 'Author Two',   affiliations: [1, 2], url: '', equal: true },
    { name: 'Author Three', affiliations: [2],    url: '' },
    { name: 'Author Four',  affiliations: [1],    url: '', corresponding: true }
  ];
  const institutions = [
    { id: 1, name: 'Institution One', url: '' },
    { id: 2, name: 'Institution Two', url: '' }
  ];

  window.CAVES_CONFIG = {
    title, subtitle, venue, authors, institutions,
    description: 'A robot learns from its own attempts. Explore five rounds of co-evolution, held-out simulation tests and physical UR5 demonstrations.',
    // Paragraphs from the submitted abstract, with mathematical subscripts in Unicode.
    abstract: [
      `Existing robot policies can perform diverse manipulation tasks, yet reliable execution remains challenging when operating conditions change or when learned skills must be chained for long-horizon tasks. To achieve policy self-improvement, a robot must discover its own weaknesses and use accumulated experience to guide both subsequent learning and task design. We introduce ${title}, an experience-driven self-improvement framework that couples autonomous task design with the co-evolution of agents and vision-language-action (VLA) policies to improve subtask planning and action execution.`,
      `${title} coordinates an execution agent, a recovery agent and a curriculum agent around a trainable VLA. During each round, the execution agent converts high-level goals into subtask instructions for the VLA and adapts them as execution unfolds. An automated annotation module segments rollouts by subtask, localizes failure onset and attributes failures to execution decisions or VLA execution. The recovery agent then selects a takeover state from these annotations, and a programmatic teacher provides corrective continuation demonstrations. The curriculum agent uses accumulated outcomes and failure diagnoses to design retest and probe tasks that revisit observed weaknesses and expose hidden ones. At the end of each evolution round, the execution agent consolidates its decision experience, and the VLA is fine-tuned on subtask-annotated segments from successful autonomous rollouts and teacher recovery demonstrations.`,
      `After five evolution rounds, ${title} improves autonomous success from 42.50% for the initial π₀ policy to 93.27% on the intermediate evaluation set. On the held-out final evaluation set, ${title} achieves 91.31% autonomous success across original and perturbed conditions, exceeding the strongest baseline, π₀.₅, by 15.60 percentage points. The evolved system achieves 84% success on unseen long-horizon compositions, while three rounds of evolution in reconstructed simulation yield 92.22% real-world success.`
    ],
    links: {
      paper: '',             // Released PDF. Until set, Paper opens the on-page abstract.
      arxiv: '',             // Unset external links are hidden.
      code: '',
      supplementary: '',     // Falls back to the local annotated video chapters.
      bibtex: '#citation'    // Or a hosted .bib file.
    },
    heroVideo: './assets/videos/caves_hero_teaser.mp4',
    heroPoster: './assets/images/caves_hero_poster.png',
    fullVideo: '',           // Optional URL of the full supplementary film.
    socialImage: './assets/images/og-cover.png',
    // Replace the entire template string with the official citation on release.
    bibtex: `@misc{caves2027,
  title  = {{${title}}: ${subtitle}},
  author = {${authors.map(a => a.name).join(' and ')}},
  year   = {2027}${venue ? ',\n  note   = {' + venue + '}' : ''}
}`
  };
})();
