/* Fig. 3 as a cutaway contour map. Round baselines are separated so the
   successive profiles are legible. The Evolution radar uses a common scale. */
(() => {
  'use strict';
  const {evolution, conditions} = window.CAVES_DATA;
  const plate = document.querySelector('#contours');
  const control = document.querySelector('#motion-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const order = conditions.map((_, i) => (i + 1) % conditions.length);
  const end = 306;
  const angle = i => end * i / (order.length - 1);
  const xy = (angle, r) => {
    const a = angle * Math.PI / 180;
    return [Math.cos(a) * r, Math.sin(a) * r].map(n => +n.toFixed(2));
  };
  const arc = (from, to, r) => `M${xy(from,r)}A${r} ${r} 0 ${to-from>180?1:0} 1 ${xy(to,r)}`;
  const colors = ['#6482aa','#6296dc','#508eed','#3789fa','#2380fc','var(--brand)'];
  const profiles = evolution.map(({scores}, j) => order.map(i => 28 + 19*j + 1.27*scores[i]));

  // Cubic interpolation in polar coordinates, with zero slope at extrema.
  // Thin construction lines between rounds are interpolants, not observations.
  function contour(radii) {
    const slope = radii.map((r,i) => {
      const a = r-radii[i-1], b = radii[i+1]-r;
      return a*b > 0 ? 2*a*b/(a+b) : 0;
    });
    let d = `M${xy(0,radii[0])}`;
    for (let i=0; i<radii.length-1; i++) {
      for (let k=1;k<=18;k++) {
        const t=k/18, u=1-t;
        const r = u*u*((1+2*t)*radii[i]+t*slope[i]) + t*t*((1+2*u)*radii[i+1]-u*slope[i+1]);
        d += `L${xy(angle(i+t), r)}`;
      }
    }
    return d;
  }

  const phases = [
    [-125,'Design','sage','design','<circle r="9"/><circle r="4"/><path d="M0-12v5M0 7v5M-12 0h5M7 0h5"/>'],
    [-55,'Execute','sky','link','<path d="M-6-9 9 0-6 9Z"/>'],
    [48,'Recover','apricot','recover','<path d="M-9-9v7h7M-9-2A9 9 0 1 1-7 6"/>'],
    [132,'Learn','lilac','learn','<path d="M0-10 11-5 0 0-11-5ZM-11 0 0 5 11 0M-11 5 0 10 11 5"/>']
  ];
  const orbit = phases.map(([a, label, wash, color, icon], i) => {
    const left = Math.cos(a*Math.PI/180) < 0;
    const next = (phases[i+1]?.[0] ?? phases[0][0]+360);
    const track = i===1 ? arc(3,next-6,284) : arc(a+6,next-6,284);
    return `<path class="orbit" d="${track}" marker-end="url(#direction)"/>
      <g transform="translate(${xy(a,284)})">
        <circle r="23" fill="var(--${wash})"/>
        <g fill="none" stroke="var(--${color})" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
        <text class="operation" x="${left?-34:34}" y="6" text-anchor="${left?'end':'start'}">${label}</text>
      </g>`;
  }).join('');

  const bands = profiles.map((radii,j) => {
    if (!j) return '';
    const prev = profiles[j-1];
    const traces = Array.from({length:5},(_,t) =>
      contour(radii.map((r,k) => prev[k] + (r-prev[k])*(t+1)/6))).join('');
    return `<path d="${traces}" stroke="${colors[j]}" stroke-opacity="${.25+.045*j}" stroke-width="1" fill="none"/>`;
  }).join('');

  const slices = evolution.map(({scores, overall},j) => {
    const radii = profiles[j];
    const [x,y] = xy(end, radii.at(-1));
    const row = -24-31*j;
    const pins = order.map((id,i) => {
      const [cx,cy] = xy(angle(i),radii[i]);
      const gap = scores[id]===0;
      return `<circle class="${gap?'gap':'pin'}" data-index="${id}" data-score="${scores[id]}" cx="${cx}" cy="${cy}"
        r="${gap?4.2:j===5?4.4:3.4}" stroke-width="${j===5?2.7:1.8}" fill="white" ${gap?'stroke-dasharray="3 3"':''}/>`;
    }).join('');
    return `<g class="slice" data-round="${j}" style="color:${colors[j]}" stroke="currentColor">
      <path class="rim" d="${contour(radii)}" ${scores.includes(0)?'mask="url(#failures)"':''}
        fill="none" stroke-width="${j===5?3:1.9}" stroke-linejoin="round"/>
      <path d="M${x},${y}l${row-y},${row-y}H204" fill="none" stroke-width="1.3"/>
      ${pins}
      <text class="reading" x="215" y="${row+6}" stroke="none">R${j}<tspan x="344" text-anchor="end">${overall.toFixed(2)}%</tspan></text>
    </g>`;
  }).join('');

  const gaps = order.map((id,i) => evolution[0].scores[id]===0
    ? `<circle transform="translate(${xy(angle(i),profiles[0][i])})" r="14" fill="black"/>` : '').join('');
  plate.innerHTML = `
    <title id="plate-title">Self-evolution over five rounds</title>
    <desc id="plate-description">Each contour shows success across 13 conditions, offset outward by round.
      Breaks mark zero initial success on environment and position. Overall success on 1,040 episodes:
      ${evolution.map((r,i)=>`Round ${i}, ${r.overall.toFixed(2)}%`).join('. ')}.
      The cycle repeats: design, execute, recover and learn.</desc>
    <defs>
      <marker id="direction" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse"
        markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#849bb8"/></marker>
      <mask id="failures" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="520">
        <rect x="-260" y="-260" width="520" height="520" fill="white"/>${gaps}
      </mask>
      <radialGradient id="relief"><stop offset=".14" stop-color="white"/><stop offset="1" stop-color="#d3e9ff"/></radialGradient>
    </defs>
    <path d="${contour(profiles.at(-1))}L0 0Z" fill="url(#relief)"/>
    <g stroke="#9cbbdf" stroke-width=".9" stroke-dasharray="2 4" fill="none">
      ${order.map((_,i)=>`<path d="M${xy(angle(i),15)}L${xy(angle(i),261)}"/>`).join('')}
    </g>
    <path d="${Array.from({length:103},(_,i)=>`M${xy(i*3,259)}L${xy(i*3,i%5?263:268)}`).join('')}" stroke="#b6c9e1" fill="none"/>
    ${orbit}
    ${bands}
    <g>${slices}</g>
    <path d="M-6 0H6M0-6V6" stroke="#6584aa" stroke-width="1.5"/>
    <path id="advance" stroke="var(--brand)" stroke-width="2.7" opacity="0" fill="none"/>
    <circle id="traveler" r="6" stroke="white" stroke-width="2.5" fill="var(--brand)" opacity="0"/>`;

  // Move between the measured outlines, holding each one for reading.
  // The phase marker follows the outer orbit independently of the data.
  const layers = [...plate.querySelectorAll('.slice')];
  const wave = plate.querySelector('#advance');
  const dot = plate.querySelector('#traveler');
  let paused = reduce.matches, visible = false, frame = 0, last = 0, elapsed = 0, active = -1;
  function loop(now) {
    if (now-last>=30) {
      elapsed += Math.min(70,now-last);
      last = now;
      const step = elapsed/3100;
      const index = Math.floor(step)%layers.length;
      const t = step%1;
      if (index!==active) {
        layers[active]?.classList.remove('active');
        layers[index].classList.add('active');
        active = index;
      }
      if (t>.54 && index<layers.length-1) {
        const u = (t-.54)/.46;
        const f = u*u*(3-2*u);
        const next = profiles[index+1];
        wave.setAttribute('d',contour(profiles[index].map((r,i)=>r+(next[i]-r)*f)));
        wave.setAttribute('opacity',Math.min(.94,5*u,5*(1-u)));
      } else wave.setAttribute('opacity',0);
      const a = 3 + (step/layers.length%1)*302;
      const distance = Math.min(...phases.map(([p])=>Math.abs((p+360)%360-a)));
      dot.setAttribute('transform',`translate(${xy(a,284)})`);
      dot.setAttribute('opacity',Math.max(0,Math.min(1,(distance-5)/3,(a-3)/5,(305-a)/5)));
    }
    frame = requestAnimationFrame(loop);
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(loop);
  }
  function preference(value) {
    paused = value;
    document.body.classList.toggle('still',paused);
    control.setAttribute('aria-label',paused?'Play motion':'Pause motion');
    control.querySelector('use').setAttribute('href',paused?'#i-play':'#i-pause');
    document.dispatchEvent(new CustomEvent('motionchange'));
    resume();
  }
  control.addEventListener('click',()=>preference(!paused));
  document.addEventListener('visibilitychange',resume);
  reduce.addEventListener('change',e=>preference(e.matches));
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(plate);
  preference(paused);
})();
