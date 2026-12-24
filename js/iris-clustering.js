// Use the same training rows as the two iris plots. Only length and width enter the fit.
(() => {
  'use strict';
  const distance2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  function nearest(point, centres) {
    let best = 0;
    for (let i = 1; i < centres.length; i++) {
      if (distance2(point, centres[i]) < distance2(point, centres[best])) best = i;
    }
    return best;
  }

  function kMeans(points, k) {
    // Start once at each observation. Add the point farthest from its closest centre.
    // Keep the converged partition with the smallest sum of squared distances.
    let best;
    for (const start of points) {
      let centres = [start];
      while (centres.length < k) {
        const d = points.map(p => distance2(p, centres[nearest(p, centres)]));
        centres.push(points[d.indexOf(Math.max(...d))]);
      }
      let prior = [];
      for (let step = 0; step < 100; step++) {
        const ids = points.map(p => nearest(p, centres));
        if (ids.every((v,i) => v === prior[i])) {
          const sse = points.reduce((s,p,i) => s + distance2(p, centres[ids[i]]), 0);
          if (!best || sse < best.sse) best = {centres, sse};
          break;
        }
        const sums = centres.map(() => [0, 0, 0]);
        points.forEach(([x, y], i) => {
          const total = sums[ids[i]];
          total[0] += x;
          total[1] += y;
          total[2]++;
        });
        if (sums.some(s => !s[2])) break;
        centres = sums.map(([x, y, count]) => [x / count, y / count]);
        prior = ids;
      }
    }
    if (!best) throw new Error('No stable partition');
    const centres = best.centres.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    return {centres, ids: points.map(p => nearest(p, centres)), sse: best.sse};
  }

  const species = ['setosa', 'versicolor', 'virginica'];
  function trainingRows(csv) {
    // This repository's CSV contains only unquoted numbers and simple labels.
    const [header, ...lines] = csv.trim().split(/\r?\n/);
    if (header !== 'sample_id,sepal_length_cm,sepal_width_cm,petal_length_cm,petal_width_cm,species,split') {
      throw new Error('Unexpected iris columns');
    }
    const rows = lines.map(line => line.split(',')).filter(r => r[6] === 'train');
    if (rows.length !== 90 || rows.some(r => r.length !== 7 || !species.includes(r[5]) ||
        r.slice(1,5).some(v => !Number.isFinite(+v) || +v <= 0))) throw new Error('Check iris training data');
    return rows.map(r => ({sepal: [+r[1],+r[2]], petal: [+r[3],+r[4]], label: r[5]}));
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = {trainingRows, kMeans};
    return;
  }
  const root = document.getElementById('ml-clustering');
  if (!root) return;
  const ko = document.documentElement.lang === 'ko';
  const t = (k, e) => ko ? k : e;
  const lab = root.querySelector('.iris-lab');
  const svg = lab.querySelector('svg');
  const table = lab.querySelector('table');
  const status = root.querySelector('.iris-status');
  const plotTitle = lab.querySelector('.iris-plot-title');
  const replay = lab.querySelector('.iris-reveal');
  const letters = 'ABCD';
  const symbols = ['●','▲','■','◆'];
  const ns = 'http://www.w3.org/2000/svg';
  function mark(tag, attrs, text) {
    const item = document.createElementNS(ns, tag);
    for (const [attr, val] of Object.entries(attrs)) item.setAttribute(attr,val);
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function draw({points, fit, part, groups}) {
    const width = Math.max(215, Math.floor(svg.getBoundingClientRect().width));
    const height = Math.round(Math.min(340, Math.max(226, width * .54)));
    const small = width < 400;
    const left = 36, right = width - 15, top = 30, bottom = height - 45;
    const [xmin, xmax, ymin, ymax] = part === 'petal' ? [0,7.5,0,2.75] : [4,8,1.75,4.5];
    const x = n => left + (n-xmin) * (right-left)/(xmax-xmin);
    const y = n => bottom - (n-ymin) * (bottom-top)/(ymax-ymin);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.setAttribute('aria-label', plotTitle.textContent + ' · ' + groups.map((g,i) => letters[i] + ' ' + g.n).join(', '));
    const plot = document.createDocumentFragment();
    for (let a=xmin; a<=xmax; a+=small && part==='petal' ? 2 : 1) {
      plot.append(mark('line',{x1:x(a),x2:x(a),y1:top,y2:bottom}),
        mark('text',{x:x(a),y:bottom+17,'text-anchor':'middle'},a));
    }
    for (let a=Math.ceil(ymin*2)/2; a<=ymax; a+=.5) {
      plot.append(mark('line',{x1:left,x2:right,y1:y(a),y2:y(a)}),
        mark('text',{x:left-8,y:y(a)+4,'text-anchor':'end'},a.toFixed(1)));
    }
    plot.append(mark('text',{x:3,y:15,class:'iris-axis'},t('너비 (cm)','Width (cm)')),
      mark('text',{x:(left+right)/2,y:height-4,class:'iris-axis','text-anchor':'middle'},t('길이 (cm)','Length (cm)')));
    const shapes = ['M0 -4.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0 -9',
      'M0 -5.5L5 4H-5Z','M-4 -4h8v8h-8Z','M0 -6L5 0 0 6 -5 0Z'];
    points.forEach(([a,b], i) => {
      const id = fit.ids[i];
      const dot = mark('path',{class:'iris-dot iris-'+id, d:shapes[id],
        transform:'translate('+x(a)+' '+y(b)+') scale('+(small ? .76 : 1)+')'});
      dot.append(mark('title',{}, letters[id]+' · '+a+' × '+b+' cm'));
      plot.append(dot);
    });
    fit.centres.forEach(([a,b],i) => {
      const cross = mark('g',{class:'iris-centre',transform:'translate('+x(a)+' '+y(b)+')'});
      cross.append(mark('path',{d:'M-5 -5L5 5M5 -5L-5 5',stroke:'#fff','stroke-width':6}),
        mark('path',{d:'M-5 -5L5 5M5 -5L-5 5',stroke:'#0a1c32','stroke-width':2.7}),
        mark('title',{},letters[i]+' · '+a.toFixed(2)+' × '+b.toFixed(2)+' cm'));
      plot.append(cross);
    });
    svg.replaceChildren(plot);
  }

  function report({fit, groups, part}) {
    const compare = replay.checked;
    const headers = compare ? [t('군집','Group'),...species] :
      [t('군집','Group'), t('표본 수','Count'), t('길이','Length'),t('너비','Width')];
    table.caption.textContent = compare ? t('군집별 실제 종 구성 (개체 수)','Species in each cluster (counts)') :
      t('군집별 표본 수와 중심 좌표 (cm)','Cluster sizes and centres (cm)');
    const head = table.tHead.rows[0];
    head.replaceChildren();
    headers.forEach(label => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = label;
      head.append(cell);
    });
    const body = table.tBodies[0];
    body.replaceChildren();
    groups.forEach((g,i) => {
      const row = body.insertRow();
      const id = document.createElement('th');
      id.scope = 'row';
      const symbol = document.createElement('span');
      symbol.setAttribute('aria-hidden','true');
      symbol.className = 'iris-'+i;
      symbol.textContent = symbols[i];
      id.append(symbol,' '+letters[i]);
      row.append(id);
      const cells = compare ? g.counts : [g.n,...fit.centres[i].map(c=>c.toFixed(2))];
      cells.forEach(n => { row.insertCell().textContent = n; });
    });
    const mixed = groups.map((g,i)=>g.counts.filter(n=>n>0).length>1 ? letters[i] : '').filter(Boolean);
    const partName = part === 'petal' ? t('꽃잎','Petal') : t('꽃받침','Sepal');
    const count = groups.length;
    plotTitle.textContent = t(partName+' 길이와 너비 · 군집 '+count+'개',partName+' length and width · '+count+' clusters');
    const msg = compare
      ? (mixed.length ? t('두 종 이상이 섞인 군집은 '+mixed.join(', ')+'입니다. 군집과 실제 종이 항상 일치하지는 않습니다.',
          'More than one species appears in '+mixed.join(', ')+'. A cluster can contain different species.') :
          t('각 군집에는 한 종만 들어 있습니다.','Each cluster contains just one species.'))
      : t('가장 많은 표본이 모인 군집을 찾아보세요. 종 이름을 공개하면 각 군집에 어떤 종이 섞였는지 알 수 있습니다.',
          'Find the largest cluster. Then reveal the species to see which ones occur together.');
    lab.querySelector('.iris-note').textContent = msg;
    status.textContent = plotTitle.textContent + '. ' + groups.map((g,i)=>letters[i]+' '+g.n).join(', ')+'. '+msg;
  }

  async function start() {
    const url = document.querySelector('#ml-dataset a[download]').href;
    const response = await fetch(url,{credentials:'omit'});
    if (!response.ok) throw new Error('Iris CSV unavailable');
    const rows = trainingRows(await response.text());
    const cache = new Map();
    let current;
    function update() {
      const part = lab.querySelector('input[name="iris-part"]:checked').value;
      const k = Number(lab.querySelector('input[name="iris-k"]:checked').value);
      const key = part + k;
      if (!cache.has(key)) {
        const points = rows.map(row => row[part]);
        const fit = kMeans(points,k);
        const groups = fit.centres.map(() => ({n:0,counts:[0,0,0]}));
        fit.ids.forEach((id,i) => {
          groups[id].n++;
          groups[id].counts[species.indexOf(rows[i].label)]++;
        });
        cache.set(key,{points,fit,groups,part});
      }
      current = cache.get(key);
      report(current);
      draw(current);
    }
    // A direct link below the lab may already be in place when the CSV arrives.
    // Only keep that anchor aligned if the reader has not scrolled away.
    const target = document.querySelector(':target');
    const anchored = target && (root.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      Math.abs(target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop)) < 2;
    status.classList.add('sr-only');
    lab.hidden = false;
    update();
    if (anchored) target.scrollIntoView({behavior:'instant'});
    lab.addEventListener('change',update);
    if ('ResizeObserver' in window) {
      let previous = -1;
      new ResizeObserver(entries => {
        const width = Math.floor(entries[0].contentRect.width);
        if (previous !== width) { previous = width; draw(current); }
      }).observe(svg);
    } else window.addEventListener('resize',()=>draw(current));
  }
  start().catch(() => {
    lab.hidden = true;
    status.classList.remove('sr-only');
    status.textContent = t('실습 데이터를 불러오지 못했습니다. 위의 붓꽃 데이터셋 링크에서 CSV 파일을 확인해 주세요.',
      'The interactive plot could not load. The iris dataset link above provides the CSV file.');
  });
})();
