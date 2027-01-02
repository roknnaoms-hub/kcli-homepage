'use strict';
// Offline KCLI editorial checks for the static homepage templates. No page writes.
const assert = require('node:assert/strict');
const {rank,defaults} = require('../js/topic-search.js');
const fit = require('../js/training-fit.js');

const practice = {service:'repeat-claims', case:'strategy', handover:'knowledge'};
const classic = /손자\s*병법|병법\s*36\s*계|삼십육계|Sun\s*Tzu|Art of War|stratagems|classic-reader|#(?:book-)?suntzu|#(?:chapter|stratagem)-\d+|21c-suntzu-portal|36-tactics/i;

const fee = /교육비|수강료|강의료|tuition|(?:training|course) fees?|(?:₩|KRW)\s*\d|\d[\d,.]*\s*(?:만?\s*원(?:\s|<|$)|KRW\b)/i;

// Match the actual closing tag, including nested sections, exercise divs and details.
function block(html, tag, id, attribute='id') {
  const tags = new RegExp('</?'+tag+'\\b[^>]*>', 'gi');
  let start, depth=0;
  for(const m of html.matchAll(tags)) {
    if(!depth) {
      if(!m[0].includes(' '+attribute+'="'+id+'"')) continue;
      start=m.index;
    }
    depth += m[0][1]==='/' ? -1 : 1;
    if(!depth) return html.slice(start,m.index+m[0].length);
  }
  assert.fail('Missing or unclosed '+tag+'#'+id);
}
function ordered(html, markers, title) {
  let last=-1;
  for(const marker of markers) {
    const pos=html.indexOf(marker);
    assert(pos>last, title+' · missing or misplaced '+marker);
    last=pos;
  }
}
function checkLayout(lang,home,reading,docs) {
  const en=lang==='en', prefix=en?'./reading/':'';
  // A valid fragment elsewhere in the site is not a substitute for the intended lesson.
  const destinations=new Map(docs.map(d=>[d.id,d.href]));
  assert.equal(destinations.get('training-fit'),'#iso-fit');
  assert.equal(destinations.get('contact'),en?'#course-inquiries':'#contact');
  assert.equal(destinations.get('strategy'),prefix+'#management-strategy');
  for(const id of ['suntzu','stratagems','classic-library',...Object.keys(practice).map(k=>'strategy-'+k)]) {
    assert.equal(destinations.get(id),prefix+'#'+id,lang+' · '+id);
  }
  home=home.replace(/<!--[\s\S]*?-->/g,'');
  const main=block(home,'main','main');
  const hero=block(main,'section','hero-title','aria-labelledby');
  assert.equal(main.indexOf(hero),main.indexOf('<section'),lang+' · lead with ISO training');
  const finder=block(hero,'section','iso-fit');
  ordered(finder,['fit-topic','id="fit-question"','id="fit-why"','id="fit-course"','data-fit-contact='],lang+' · training journey');
  assert(finder.includes('id="fit-example"') && finder.includes('href="./paths/"') && finder.includes('href="#contact"'),lang+' · examples and contact');
  const guidance=/<(?=[^>]*\sid="(?:iso-fit|fit-topic|fit-result|fit-question|fit-why|fit-course|fit-example)")[^>]*\shidden\b/i;
  assert.doesNotMatch(finder,guidance,lang+' · hidden guidance');
  const first=home.split(/<body\b[^>]*>/i).pop().split('<main')[0]+hero;
  // The subjects and rationales are rendered by JS and do not occur in the static hero.
  const topics=fit.items.flatMap(item=>item[lang].slice(0,3)).join('\n');
  assert.doesNotMatch(first+'\n'+topics,fee,lang+' · keep fees off the first screen');
  assert.doesNotMatch(topics,classic,lang+' · finder should focus on training');
  const learning=block(home,'section',en?'learning':'learning-hub');
  const optional='href="'+prefix+'#classic-library"';
  const exercises=Object.keys(practice).map(key=>'href="'+prefix+'#strategy-'+key+'"');
  for(const marker of exercises) ordered(learning,[marker,'href="'+prefix+'#humanities"',optional],lang+' · exercises before optional reading');
  const beforeShelf=home.split('id="classic-library"')[0];
  assert.doesNotMatch(beforeShelf,classic,lang+' · no featured classics');
  assert(home.includes('href="'+prefix+'#management-strategy"'),lang+' · strategy menu');
  assert(!home.slice(0,home.indexOf(learning)).includes('#classic-library'),lang+' · no promoted library link');
  if(!reading) return;
  const page=reading.replace(/<!--[\s\S]*?-->/g,'');
  const workshop=block(page,'section','management-strategy');
  const humanities=block(page,'section','humanities');
  assert(page.indexOf(workshop)<page.indexOf(humanities),lang+' · strategy before humanities');
  if(en) assert.doesNotMatch(page.split('id="classic-library"')[0],classic,lang+' · keep strategy practical');
  assert(!workshop.includes('#classic-library'),lang+' · keep the optional library in humanities');
  const relative=en?'../':'./';
  assert.match(workshop,/ISO\s*9001/i);
  assert(workshop.includes('href="'+relative+'iso-auditor-training/#iso-9001"'),lang+' · ISO 9001 course');
  for(const [key,topic] of Object.entries(practice)) {
    const id='strategy-'+key;
    const panel=block(workshop,'div',id).replaceAll('&amp;','&');
    assert(workshop.includes('href="#'+id+'"'),lang+' · tab '+id);
    assert.equal(fit.lookup(topic)?.number,9001,topic);
    for(const group of [false,true]) {
      const url=relative+fit.contact(fit.lookup(topic),group);
      assert(panel.includes('href="'+url+'"'),lang+' · '+id+' · '+url);
    }
  }
  const shelf=block(humanities,'details','classic-library');
  const opening=shelf.split('>')[0];
  assert.match(opening,/\sopen(?:\s|=|$)/i,lang+' · optional reading must start open');
  assert.doesNotMatch(opening,/\shidden(?:\s|=|$)/i,lang+' · optional reading must remain visible');
  assert.match(shelf,en?/<summary>[^<]*optional/i:/<summary>[^<]*선택/,lang+' · mark reading as optional');
  for(const [book,kind,n] of [['suntzu','chapter',13],['stratagems','stratagem',36]]) {
    const collection=block(shelf,'div',book);
    assert(shelf.includes('href="#'+book+'"'),lang+' · '+book);
    const ids=Array.from(collection.matchAll(/id="((?:chapter|stratagem)-\d+)"/g),m=>m[1]);
    assert.deepEqual(ids,Array.from({length:n},(_,i)=>kind+'-'+String(i+1).padStart(2,'0')),lang+' · '+book);
    for(const [i,id] of ids.entries()) {
      const query=en?kind+' '+(i+1):'제'+(i+1)+(kind==='chapter'?'편':'계');
      assert.equal(destinations.get(id),prefix+'#'+id,lang+' · '+id);
      assert.equal(rank(docs,query,defaults)[0]?.id,id,lang+' · '+query);
    }
  }
}

// Apply the same policy to deployed, fallback and proposed search weights.
function searchFailures(corpus,weights,needs) {
  const failures=[];
  // This phrase already belongs to the English training set. Check its secondary hits separately.
  const isClassic=d=>/^(?:book-suntzu|suntzu|stratagems|classic-library|chapter-\d+|stratagem-\d+)$/.test(d.id) || classic.test(d.title);
  const management=rank(corpus.en,'management strategy',weights);
  if(management[0]?.id!=='strategy' || management.some(isClassic)) failures.push('en management strategy · expected practice');
  for(const [ko,en,id] of needs) for(const [lang,q] of [['ko',ko],['en',en]]) {
    const hits=rank(corpus[lang],q,weights);
    if(hits[0]?.id!==id) failures.push(lang+' '+q+' → '+id);
    if(id==='strategy' || id.startsWith('strategy-')) {
      if(hits.some(isClassic))
        failures.push(lang+' '+q+' · unexpected classic');
    }
  }
  return failures;
}
module.exports={checkLayout,searchFailures};
