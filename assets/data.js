/* CAVES study data. The arrays keep the source column order. Rates in percent.
   Evaluation results are pooled over episodes, never averaged across unequal suites. */
(() => {
  'use strict';
  const conditions = ['Original', 'Layout', 'Background', 'Camera', 'Language', 'Lighting', 'Noise',
    'Robot init.', 'Environment', 'Object', 'Position', 'Semantic', 'Task'];

  // Main Fig. 3a–b. Each row is a complete evaluation on the same 1,040 episodes.
  const evolution = [
    [42.50,  67.5, 50,   67.5, 70,   20,   45,   72.5, 52.5,  0,   55,    0,   37.5, 15],
    [66.35,  72.5, 62.5, 77.5, 70,   65,   80,   75,   70,   52.5, 75,   50,   70,   42.5],
    [71.35,  80,   75,   82.5, 72.5, 75,   77.5, 82.5, 60,   60,   77.5, 42.5, 77.5, 65],
    [79.81,  82.5, 82.5, 85,   90,   82.5, 87.5, 90,   85,   67.5, 77.5, 60,   82.5, 65],
    [85.19,  87.5, 82.5, 90,   90,   92.5, 92.5, 95,   95,   75,   80,   67.5, 85,   75],
    [93.27, 100,   87.5, 95,   95,  100,   97.5, 97.5,100,   87.5, 87.5, 85,   95,   85]
  ].map(([overall, ...scores]) => ({overall, scores}));

  // Supplement Table S6, transposed and reordered to match Fig. 3.
  const random = [
    [63.08, 77.5, 67.5, 82.5,  77.5,  72.5,  81.25, 77.5, 65, 61.25, 56.25, 16.25, 67.5, 17.5],
    [59.23, 62.5, 65,   78.75, 76.25, 70,    78.75, 73.75,60, 58.75, 52.5,  15,    62.5, 16.25],
    [63.46, 90,   67.5, 73.75, 80,    70,    77.5,  78.75,65, 45,    62.5,  17.5,  80,   17.5],
    [63.27, 85,   60,   80,    76.25, 71.25, 80,    82.5, 70, 45,    62.5,  17.5,  77.5, 15],
    [66.54, 83.75,67.5, 77.5,  77.5,  77.5,  85,    87.5, 70, 50,    66.25, 17.5,  85,   20]
  ].map(([overall, ...scores]) => ({overall, scores}));

  // Main Table 1 and Table S8, inclusive of group totals.
  // Background camera language layout light noise robot | Plus | env object position semantic task | PRO | original overall
  const methods = [
    ['CAVES',        96,   92.5, 92.75, 91.5, 95.5,90.5,91.5,93,    87,89.25,84.25,95.5,86.5,88.5,97.5,91.31],
    ['π₀.₅',         96.5, 82.5, 94.25, 82, 94.75,91.25,83.25,89.77,43.25,87.75,26.75,95.75,24,55.5,95,75.71],
    ['Cosmos Policy',89.75,83.5, 92,    81.5,95.25,94.75,71.5,87.31,27.5,84.75,0.5,91.25,21.75,45.15,98.5,70.21],
    ['OpenVLA-OFT',  84.25,70.5, 92,    71.5,93,74.5,25.5,73.15,15,77,7,96,9,40.8,95.5,60.60],
    ['X-VLA',        94.5, 22.5, 82.25, 60.5,96.25,49.5,92.75,72,1.25,77.5,1.75,86,17,36.7,95,58.25],
    ['SimVLA',       68,   31.75,67.75, 78.5,88.75,68,69.5,66.62,15.75,77.75,6.25,81,21.75,40.5,95,56.92],
    ['FastWAM',      60,   40.25,78.75, 68.5,88,59,75.5,67.04,19.25,74.5,0,82,14.75,38.1,89,55.90],
    ['π₀',           68.25,66.75,26,    45.5,58,65.75,31.5,52.15,0,57.25,0.25,27.5,15,20,70,39.50],
    ['SmolVLA',      48,   27,   22.75, 40.5,56.25,29,46.75,38.46,9.25,48,0,29.25,4.75,18.25,58.5,30.88]
  ].map(([name, ...row]) => ({
    name, totals: [row[15],row[7],row[13],row[14]],
    scores: [14,3,0,1,2,4,5,6,8,9,10,11,12].map(i => row[i])
  }));

  // Main Tables 2 and 4. Table S10 gives counts out of ten per composition.
  const sequences = [
    [8,8,9,8,9], [5,3,4,5,4], [5,2,4,4,4], [4,1,3,4,3], [3,2,3,3,3],
    [3,1,3,3,2], [3,1,3,3,2], [4,2,1,2,1], [3,1,1,2,0], [1,0,0,3,1]
  ].map((counts,i) => ({
    name: methods[i]?.name || 'Goal-only π₀', counts,
    totals: [counts.reduce((sum,n) => sum+n,0)*2, ...counts.map(n => n*10)]
  }));

  const tasks = [ // Supplement Table S9, in scoring order.
    ['Four-item collection', 'Alphabet soup', 'Tomato sauce', 'Cream cheese', 'Butter'],
    ['Table setting', 'Push plate in front of stove', 'Place black bowl on plate', 'Place cream cheese on bowl', 'Put wine bottle on rack', 'Open middle drawer', 'Turn on stove'],
    ['Food and drink collection', 'Milk', 'Cream cheese', 'Butter', 'Orange juice', 'Chocolate pudding'],
    ['Ordered food collection', 'Cream cheese', 'Butter', 'Alphabet soup', 'Tomato sauce'],
    ['Five-item collection', 'Alphabet soup', 'Cream cheese', 'Salad dressing', 'Tomato sauce', 'Butter']
  ];

  // Main Table 5 and Table S12. Cup, blocks, fruit × nominal, layout, lighting.
  // The last entry in each row is the SEPARATE 10-trial composition evaluation.
  const hardware = [
    ['CAVES',           [[10,8,9],[10,9,9],[9,9,10]], 8],
    ['Sim fine-tuned π₀',[[9,5,4],[8,6,5],[7,7,6]],   0],
    ['Real-only π₀',    [[7,1,4],[5,1,3],[5,5,5]],    0]
  ].map(([name, counts, composition]) => ({
    name, counts, composition,
    byCondition: [0,1,2].map(i => counts.reduce((sum,task) => sum+task[i],0)),
    total: counts.flat().reduce((sum,n) => sum+n,0)
  }));

  // Main Table 3. Agent, VLA, wording, then pooled success (%).
  const alignment = [
    ['Early','Early','Aligned',66.35], ['Final','Early','Aligned',72.40],
    ['Early','Final','Aligned',77.12], ['Final','Final','Aligned',93.27],
    ['Final','Final','Free-form',68.75]
  ];
  // Table S7. Matched control in the same order as methods[].totals.
  const matched = [62.52,67.15,54.50,82.50];
  // Table S3. Successful continuations / failed student rollouts, recovery rate (%).
  const recovery = [[446,585,76.24],[506,620,81.61],[507,603,84.08],[650,736,88.32],[610,677,90.10]];

  window.CAVES_DATA = {conditions, evolution, random, methods, sequences, tasks, hardware, alignment, matched, recovery};
})();
