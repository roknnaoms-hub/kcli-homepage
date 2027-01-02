'use strict';
// From the site root: node --test scripts/test-home-policy.cjs
// Exercise changed copies in memory. Never edit site files or send enquiries.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {checkLayout,searchFailures}=require('./check-home-policy.cjs');
const {defaults,rank,ontology}=require('../js/topic-search.js');
const {build}=require('./rsi-daily.cjs');
const {corpus}=build(true);
const read=p=>fs.readFileSync(p,'utf8');
const ko=read('index.html'),en=read('en/index.html'),reading=read('en/reading/index.html');
function reject(name,source,from,to,reason) {
  test(name,()=>{
    const changed=source.replace(from,to);
    assert.notEqual(changed,source,'Update the test fixture');
    const args=source===ko ? ['ko',changed,changed,corpus.ko] :
      ['en',source===en?changed:en,source===reading?changed:reading,corpus.en];
    assert.throws(()=>checkLayout(...args),reason);
  });
}
reject('Do not promote classics in the main menu',ko,'#management-strategy">','#management-strategy">손자병법 ',/featured classics/);
reject('Do not lead English strategy with a book',en,'>Management strategy<','>Sun Tzu<',/featured classics/);
for (const [lang,page] of [['ko',ko],['en',reading]]) {
  reject(lang+' reading starts expanded',page,'class="classic-library" open','class="classic-library"',/start open/);
  reject(lang+' reading stays visible',page,'id="classic-library"','id="classic-library" hidden',/remain visible/);
}
reject('Retain the optional label',ko,'<summary>선택 읽기','<summary>필수 읽기',/mark reading as optional/);
reject('A duplicate chapter cannot replace a missing chapter',ko,'id="chapter-13"','id="chapter-12"',/suntzu/);
reject('Retain the last stratagem',reading,'id="stratagem-36"','id="missing"',/stratagems/);
reject('Keep each exercise connected to a relevant group enquiry',reading,
  'focus=iso-9001&amp;topic=strategy#contact','focus=iso-9001&amp;topic=knowledge#contact',/strategy-case/);
reject('Keep the reason for training visible',ko,'id="fit-why"','hidden id="fit-why"',/hidden guidance/);
reject('Keep tuition off the initial view',en,'class="hero-lead">','class="hero-lead">Tuition ',/keep fees/);
test('Reject a classic even when the intended result still ranks first',()=>{
  const docs=structuredClone(corpus.ko);
  const book=docs.find(d=>d.id==='suntzu');
  book.fields[2]={flat:'경영전략',words:['경영전략']};
  const results=rank(docs,'경영전략',defaults);
  assert.equal(results[0].id,'strategy');
  assert(results.some(d=>d.id===book.id));
  const found=searchFailures({...corpus,ko:docs},defaults,[['경영전략','Business strategy','strategy']]);
  assert.deepEqual(found,['ko 경영전략 · unexpected classic']);
});
test('Training enquiries and named readings keep distinct destinations',()=>{
  for(const [lang,q,id] of [
    ['ko','ISO교육수요','training-fit'],['ko','ISO 교육의 필요성','training-fit'],
    ['ko','수강 문의','contact'],['en','ISO training inquiries','contact'],
    ['ko','ISO 9001 교육 문의','fees'],['ko','ISO 9001 로그인','login'],
    ['ko','직무별 ISO 교육','iso-jobs'],['ko','손자병법','suntzu'],
    ['ko','병법36계','stratagems'],['en','Stratagem 36','stratagem-36']
  ]) assert.equal(rank(corpus[lang],q,defaults)[0]?.id,id,q);
});

for (const [lang,home,title] of [['ko',ko,'트렌드 분석'],['en',en,'Trend analysis']]) {
  test(lang+' trend links are separate from the AI curriculum and searchable',()=>{
    const trends=home.match(/<section id="trend-analysis"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    const ai=home.match(/<section aria-labelledby="ai-path-title">([\s\S]*?)<\/section>/)?.[1];
    assert(trends && ai);
    assert(home.split('</header>')[0].includes('href="#trend-analysis"'));
    const branch=ontology(lang==='en').roots.find(root=>root.title===title);
    const ids=new Set(branch.children.flatMap(group=>group.ids));
    const docs=corpus[lang];
    for (const group of branch.children) assert(trends.includes('<h4>'+group.title+'</h4>'));
    const hrefs=[...trends.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(hrefs).size,hrefs.length);
    for (const href of hrefs) {
      assert(ids.has(docs.find(d=>d.href===href)?.id),href);
      assert(!ai.includes('href="'+href+'"'),href);
    }
    for (const id of ['papers','mgi-2026','nia-2027','agi-chronicles','business-outlook-2027',
      'trends-2027','keyword-graph-2027','turning-points-2027','world-ahead-2027','trend-korea','report']) {
      assert(hrefs.includes(docs.find(d=>d.id===id)?.href),id);
    }
    assert.equal(rank(docs,title,defaults)[0]?.href,'#trend-analysis');
  });
}
