'use strict';
// Run from the repository root with Node >= 18. No network calls or automatic publishing.
// Standard output is the evaluation record. --write updates one local JSON only on acceptance.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {ontology, valid, rank, labels, catalogue, defaults} = require('../js/topic-search.js');
const {checkLayout,searchFailures} = require('./check-home-policy.cjs');
const config = 'js/topic-weights.json';
const read = name => fs.readFileSync(name, 'utf8');
const languages = ['ko','en'];
const train = {
  ko: [
    ['교육과정','courses'],['수강료','fees'],['자격 등록','register'],['심사코드','codes'],
    ['정보보안','c27001'],['안전보건 교육','c45001'],['9001 요구사항','s9001'],['ISO 42001 교육','c42001'],
    ['심사원 역량','auditor-competence'],['표본추출','audit-sampling'],['심사 일수','audit-time'],['품질관리도구','lean-six-sigma-tools'],
    ['AI 연구','research'],['문서검색','rag'],['인공지능 동향','report'],['심사 지침','iso-19011-guide'],
    ['심사원 등록','register'],['수강생 강의실','login'],['환경 경영 교육','c14001'],['심사 정보 수집','audit-information']
  ],
  en: [
    ['auditor training','courses'],['sign in','login'],['training cost','fees'],['sector codes','codes'],
    ['9001 course','c9001'],['27001 clauses','s27001'],['management strategy','strategy'],['continuing education','auditor-cpd'],
    ['sample size','audit-sampling'],['audit findings','audit-findings'],['quality tools','lean-six-sigma-tools'],['audit duration','audit-time'],
    ['AI report','report'],['data readiness','ready'],['auditor registration','register'],['ISO 45001 course','c45001'],
    ['environmental management','c14001'],['RSI governance','rsi'],['privacy course','c27701'],['quality goals','goals']
  ]
};
const check = {
  ko: [
    ['제조 AI','manufacturing-ai'],['제조 AI 심사','manufacturing-ai-audit'],['숫자 인식','ml-digits'],['에이전틱 AI','agentic-ai-education'],['피지컬 AI','physical-ai'],
    ['교육비','fees'],['로그인','login'],['심사원 자격','register'],['심사 샘플링','audit-sampling'],
    ['심사원수','audit-time'],['문서검토','audit-information'],['ISO9001','c9001'],['ISO 14001 조항','s14001'],
    ['개인정보보호 교육','c27701'],['인공지능경영 교육','c42001'],['지식그래프','graph'],['국방품질','dqms'],
    ['재귀적 자기개선','rsi'],['AI 논문 102편','papers'],['품질 경영 원칙','quality-principles'],['교육 문의','contact'],
    ['강의실','login'],['교육 일정','fees'],['전문성 개발','auditor-cpd'],['심사 절차','audit-procedure'],
    ['ISO19011교육시간','safety-core'],['ISO 19011:2026 교육비','safety-tasks'],['2027 ISO 9001','safety-tasks'],
    ['ISO 19011 12시간','class'],['ISO 19011 로그인','login'],['ISO 19011 수료증','certificate'],
    ['Attention is all','attention-paper'],['트랜스포머','attention-paper'],['트랜스포머 논문','attention-paper'],['자기 어텐션','attention-paper'],['멀티헤드 어텐션','attention-paper'],['QKV','attention-paper'],
    ['J-스페이스','ai-memory'],['제이스페이스','ai-memory'],['인공지능 메모리','ai-memory'],['KV 캐시','ai-memory'],['잔차 스트림','ai-memory'],['전역 작업공간','ai-memory'],
    ['AI 거버넌스','ai-governance'],['국제내부감사인협회','ai-governance'],['IIA','ai-governance'],['AI 내부감사','ai-governance'],
    ['AI 안전성 연구','ai-safety-map'],['12987편','ai-safety-map'],['적대적 강건성','ai-safety-map'],
    ['암묵지','organizational-knowledge'],['형식지','organizational-knowledge'],['지식경영','organizational-knowledge'],['ISO 9001 7.1.6','organizational-knowledge'],['현장 노하우 전수','organizational-knowledge'],
    ['직무별 ISO 교육','iso-jobs'],['행정사','iso-agent'],['행정사 ISO 교육','iso-agent'],['행정사 자격','agent'],['정보시스템감리원','iso-supervisor'],['안전관리자','iso-safety'],
    ['2027년 경제정책방향','economy-2027'],['27년도 경제정책방향','economy-2027'],['3대 성장동력','growth-2027'],['7대 SEED','growth-2027'],['K-GX','growth-2027'],
    ['군 간부 PDCA','military-pdca'],['심사 자격 비교','audit-roles'],['린 6시그마','iso-lean-six-sigma'],
    ['RSI','rsi'],['RSI 승인 절차','rsi-approval'],['17개 통제장치','rsi-controls'],
    ['RSI 심사 증거','rsi-audit'],['RSI 발전연표','rsi-architecture'],['강화학습 RSI 차이','rl-rsi'],
    ['지도학습','ml-dataset'],['비지도학습','ml-clustering'],
    ['지도학습 데이터셋 · 붓꽃 분류','ml-dataset'],['군집분석','ml-clustering'],
    ['RL','rl-taxonomy'],['강화학습','rl-taxonomy'],['강화학습 기술 분류도','rl-taxonomy'],['PPO','rl-taxonomy'],['분포강화학습','rl-taxonomy'],
    ['AI 발전연표','ai-history'],['심사 기본 용어','audit-glossary'],['교육안내서','handbooks'],
    ['AGI','agi-1997'],['범용인공지능','agi-1997'],['AGI 평가','agi-2024'],['AGI 2026','agi-2026'],
    ['터틀 다이어그램','turtle-diagram'],['ISO 9001 교재','iso-9001-visuals'],['ISO 19011 교재','iso-19011-visuals'],
    ['ISO9001 7.2','iso-9001-competence'],['특채 승인','iso-9001-concession'],['ISO 9001 9.1','iso-9001-performance'],
    ['수강 신청','fees'],['ISO 19011 강의실','class'],['ISO19011동영상','login'],['ISO 45001','c45001'],
    ['ISO 9001:2026 강의실','login'],['ISO/IEC 27001:2022 로그인','login'],['ISO 22301 수강료','fees']
  ],
  en: [
    ['login','login'],['course fees','fees'],['IAF','codes'],['ISO/IEC 42001','c42001'],
    ['audit sampling','audit-sampling'],['auditor competence','auditor-competence'],['ISO 9001 requirements','s9001'],['occupational safety course','c45001'],
    ['information security','c27001'],['registration fees','register'],['RSI','rsi'],['knowledge graph','graph'],
    ['training history','history'],['AI research','research'],['defense quality','dqms'],['audit time','audit-time'],
    ['quality practice','goals'],['RAG','rag'],['business continuity','c22301'],['AI training','c42001'],
    ['ISO 19011 hours','safety-core'],['ISO/IEC 27001:2022 fees','safety-tasks'],['2027 ISO 45001 tuition','safety-tasks'],
    ['ISO 19011 classroom','class'],['ISO 19011 sign in','login'],['ISO 19011 certificate','certificate'],
    ['Attention Is All You Need','attention-paper'],['Transformer','attention-paper'],['self-attention','attention-paper'],['multi-head attention','attention-paper'],['cross attention','attention-paper'],['Vaswani','attention-paper'],
    ['J-space','ai-memory'],['AI memory','ai-memory'],['KV cache','ai-memory'],['residual stream','ai-memory'],['J-lens','ai-memory'],['global workspace','ai-memory'],
    ['AI governance','ai-governance'],['AI governance best practices','ai-governance'],['IIA','ai-governance'],['AI internal audit','ai-governance'],
    ['AI safety research','ai-safety-map'],['The shape of AI safety','ai-safety-map'],['adversarial robustness','ai-safety-map'],
    ['tacit knowledge','organizational-knowledge'],['explicit knowledge','organizational-knowledge'],['knowledge transfer','organizational-knowledge'],['SECI','organizational-knowledge'],['AAR','organizational-knowledge'],
    ['ISO training by profession','iso-jobs'],['ISO training for administrative agents','iso-agent'],['IT supervisor','iso-supervisor'],['safety manager','iso-safety'],
    ['2027 economic policy','economy-2027'],['growth drivers','growth-2027'],['K-GX','growth-2027'],
    ['Military PDCA','military-pdca'],['Audit roles','audit-roles'],['Lean Six Sigma','iso-lean-six-sigma'],
    ['RSI approval','rsi-approval'],['17 controls','rsi-controls'],['RSI audit','rsi-audit'],
    ['RSI architecture','rsi-architecture'],['RL and RSI','rl-rsi'],
    ['supervised learning','ml-dataset'],['unsupervised learning','ml-clustering'],
    ['iris classification','ml-dataset'],['K-means','ml-clustering'],
    ['RL','rl-taxonomy'],['reinforcement learning','rl-taxonomy'],['RL taxonomy','rl-taxonomy'],['DQN','rl-taxonomy'],['MuZero','rl-taxonomy'],
    ['AI timeline','ai-history'],
    ['manufacturing AI','manufacturing-ai'],['manufacturing AI audit','manufacturing-ai-audit'],['handwritten digit classifier','ml-digits'],['agentic AI education','agentic-ai-education'],
    ['AGI','agi-1997'],['artificial general intelligence','agi-1997'],['Levels of AGI','agi-2024'],['AGI cognitive abilities','agi-2026'],
    ['audit glossary','audit-glossary'],['auditor handbooks','handbooks'],['turtle diagram','turtle-diagram'],
    ['ISO 9001 textbook','iso-9001-visuals'],['ISO 19011 textbook','iso-19011-visuals'],
    ['ISO 9001 7.2','iso-9001-competence'],['ISO 9001 8.7','iso-9001-concession'],['ISO 9001 9.1','iso-9001-performance'],
    ['sign up','fees'],['ISO 19011 videos','login'],['ISO 45001','c45001'],
    ['ISO/IEC 27001:2022 login','login'],['ISO 53001 tuition','fees'],['ISO 9001 training cost','safety-tasks']
  ]
};
// Synthetic visitor questions, kept out of training. Never use raw visitor data.
const needs = [
  ["같은 불만이 반복돼요", "Repeat customer complaints", "path-repeat-claims"],
  ["AI 보고서를 어디까지 믿어도 될까요?", "Can I trust an AI report?", "path-ai-review"],
  ["서명 없는 점검표", "Missing inspection signature", "path-evidence"],
  ["아차사고 재발", "Recurring near misses", "path-near-miss"],
  ["에너지 절감 효과", "Energy savings", "path-energy"],
  ["업무 재개 기준", "Service recovery criteria", "path-continuity"],
  ["인사이동 후 권한 회수", "Revoke access after transfer", "path-access-review"],
  ["개인정보 수집 최소화", "Collect less personal data", "path-privacy"],
  ["지속가능발전 성과 측정", "Sustainability outcomes", "path-impact"],
  ["나에게 맞는 ISO 교육", "Which ISO course fits my job?", "training-fit"],
  ["ISO 교육 수요", "ISO training needs", "training-fit"],
  ["ISO 교육 필요성", "ISO training benefits", "training-fit"],
  ["ISO 수강 문의", "ISO course inquiry", "contact"],
  ["ISO 교육 문의", "ISO training enquiry", "contact"],
  ["ISO 교육이 왜 필요한가요", "Why learn ISO?", "training-fit"],
  ["심사원 준비 어디서부터", "How do I become an auditor?", "fit-auditor"],
  ["전역 후 진로", "Career after military service", "fit-career"],
  ["기업 맞춤 교육 상담", "Group training enquiry", "contact"],
  ["고객 불만", "Customer complaints", "path-repeat-claims"],
  ["AI 보고서 검토", "Review AI reports", "path-ai-review"],
  ["직무별 교육 상담", "Training for my role", "training-fit"],
  ["경영 전략", "Strategy exercises", "strategy"],
  ["ISO 9001 실습", "ISO 9001 exercises", "strategy"],
  ["경영전략", "Business strategy", "strategy"],
  ["고객 응대", "Customer service", "strategy-service"],
  ["납기 관리", "Delivery planning", "strategy-case"],
  ["업무 인수인계", "Staff handovers", "strategy-handover"],
  ["동양 고전으로 살펴보는 의사결정", "Decision-making in East Asian classics", "classic-library"],
  ["손자병법 1편", "Sun Tzu chapter 1", "chapter-01"],
  ["손자병법 제13편", "Sun Tzu chapter 13", "chapter-13"],
  ["병법36계 제36계", "36 Stratagems stratagem 36", "stratagem-36"],
  ["니체", "Nietzsche", "nietzsche"],
  ["동양 고전", "Optional reading", "classic-library"],
  ["손자 병법", "Sun Tzu 13 chapters", "suntzu"],
  ["병법 36계", "36 Stratagems", "stratagems"],
  ["손자병법", "Sun Tzu", "suntzu"],
  ["병법36계", "Thirty-Six Stratagems", "stratagems"],
];
for (const [ko,en,id] of needs) {
  check.ko.push([ko,id]);
  check.en.push([en,id]);
}
// Exercise the shared LMS and enquiry routes independently of the catalogue's aliases.
for (const n of [9001,14001,45001,22301,27001,27701,42001,53001,19011]) {
  check.ko.push(['ISO '+n+' 교육일정','fees'],['ISO'+n+'로그인','login']);
  check.en.push(['ISO '+n+' schedule','fees'],['ISO '+n+' login','login']);
  if (n !== 19011) {
    check.ko.push(['ISO '+n+' 강의실','login']);
    check.en.push(['ISO '+n+' classroom','login']);
  }
}
const eps=1e-10;
function validateState(s) {
  assert.equal(s.schema,1);
  assert.deepEqual(Object.keys(s).sort(),['generation','order','q','schema','weights']);
  assert(Number.isSafeInteger(s.generation) && s.generation>=0);
  assert(valid(s.weights));
  assert.deepEqual([...s.order].sort(),[0,1,2]);
  assert(s.q && Object.getPrototypeOf(s.q)===Object.prototype);
  for(const [k,v] of Object.entries(s.q)) {
    assert(/^[1-6]{3}:[0-5]$/.test(k) && Number.isFinite(v) && Math.abs(v)<=12);
  }
}
function build(full) {
  const corpus={}, hierarchy={};
  const map=read('sitemap.xml');
  const checked=new Set();
  for(const lang of languages) {
    const en=lang==='en', dir=en?'en/':'';
    const html=read(dir+'index.html');
    const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1];
    assert(html.includes('<html lang="'+lang+'"') && html.includes('id="topic-search"') && html.includes('js/topic-search.js?'));
    assert(html.includes('css/topic-search.css?') && html.includes('name="viewport"'));
    const anchors=labels(main);
    const docs=catalogue(en,anchors);
    const {roots,groups}=ontology(en);
    const seen=new Set();
    let edges=0;
    assert.equal(new Set(roots.map(r=>r.title)).size,roots.length);
    for(const root of roots) {
      assert(root.title.trim() && root.children.length);
      for(const group of root.children) {
        assert(group.title.trim() && group.ids.length && group.related.length,group.id);
        assert.equal(new Set(group.related).size,group.related.length);
        for(const id of group.ids) {
          assert(!seen.has(id),lang+' duplicate parent for '+id);
          seen.add(id);
        }
        for(const key of group.related) {
          assert(key!==group.id && groups.get(key)?.related.includes(group.id),group.id+' invalid relation '+key);
          edges++;
        }
      }
    }
    assert.deepEqual(seen,new Set(docs.map(d=>d.id)),lang+' catalogue and hierarchy differ');
    assert(roots.findIndex(r=>r.children.includes(groups.get('strategy'))) <
      roots.findIndex(r=>r.children.includes(groups.get('sun'))));
    hierarchy[lang]={roots:roots.length,concepts:groups.size,resources:seen.size,relations:edges/2};
    const readingPage=en ? (full ? read('en/reading/index.html') : null) : html;
    checkLayout(lang,html,readingPage,docs);
    const queriesByText=new Map();
    for(const {href,id} of docs) for(const label of anchors.get(href)||[]) {
      const query=label.replace(/[^A-Za-z0-9가-힣 ]/g,' ').replace(/\s+/g,' ').trim();
      if(query.length<3 || query.length>65) continue;
      if(!queriesByText.has(query)) queriesByText.set(query,id);
      else if(queriesByText.get(query)!==id) queriesByText.set(query,null);
    }
    docs.linkTests=[...queriesByText].filter(([q,id])=>id && ![...train[lang],...check[lang]].some(([text])=>q===text));
    assert(docs.linkTests.length>0);
    assert.equal(new Set(docs.map(d=>d.id)).size,docs.length);
    for (const q of ['ISO 9001:2015 로그인','ISO 9001:2015 login','ISO 99999 classroom','ISO 99999 강의실']) {
      assert.equal(rank(docs,q,defaults).length,0,lang+' '+q+' must not link to a different standard or edition');
    }
    for(const {id,href} of docs) {
      if(id==='login') {
        assert.equal(href,'https://kcli-iso19011-records.roknaoms.chatgpt.site/classroom'+(en?'?lang=en':''));
        assert(html.includes('href="'+href+'" target="_top"'));
        continue;
      }
      // English topics may point to shared Korean pages one level up.
      // A numbered short is a query on this home page, never a file path.
      if (id.startsWith('short-')) {
        const number=id.slice(6);
        assert(/^(?:0[1-9]|[12]\d|30)$/.test(number),id);
        assert.equal(href,'?short='+number+'#shorts');
        assert(main.includes('id="shorts"') && html.includes('js/shorts.js?'),lang+' shorts');
        checked.add(dir+href);
        continue;
      }
      assert(/^(?:(?:\.\/|\.\.\/)(?:[a-z0-9-]+\/)+(?:\?v=[a-zA-Z0-9-]+)?)?(?:#[a-z0-9-]+)?$/.test(href) && href,href);
      assert(en || !href.startsWith('../'),href);
      const [part,hash]=href.split('#');
      const path=require('node:path').posix.join(dir,part.split('?')[0]).replace(/^\.$/,'');
      if(part) {
        // Published entries use the custom domain or the original Pages URL.
        const origins = ['https://www.kcli.ai.kr/', 'https://roknnaoms-hub.github.io/kcli-homepage/'];
        assert(origins.some(base => map.includes('<loc>'+base+path+'</loc>')),path+' missing from sitemap');
      }
      if(!part || full) {
        const target=part ? read(path+'index.html') : html;
        assert(target.includes('<title>'));
        if(hash) assert(target.includes('id="'+hash+'"'),lang+' '+href);
        checked.add(path+'#'+(hash||''));
      }
    }
    const queries=new Set();
    for(const [q,id] of [...train[lang], ...check[lang]]) {
      assert(docs.some(d=>d.id===id) && !queries.has(q));
      queries.add(q);
    }
    corpus[lang]=docs;
  }
  const defaultFailures=searchFailures(corpus,defaults,needs);
  assert(!defaultFailures.length,'Default search · '+defaultFailures.join(', '));
  return {corpus,hierarchy,checked:checked.size};
}
function score(corpus,set,w,langs=languages) {
  let rr=0, top=0, hit=0, count=0;
  const ranks={};
  for(const lang of langs) for(const [q,id] of set[lang]) {
    const results=rank(corpus[lang],q,w);
    const r=results.findIndex(d=>d.id===id)+1;
    ranks[lang+' '+q]=r||6;
    rr+=r ? 1/r : 0;
    top+=+(r===1); hit+=+(r>0); count+=results.length;
  }
  const n=Object.keys(ranks).length;
  return {n,top,hit,mrr:rr/n,J:(.7*rr+.3*top-.01*count)/n,ranks};
}
function ledger(a,b) {
  const losses=[],gains=[];
  for(const q of Object.keys(a.ranks)) {
    assert(Object.hasOwn(b.ranks,q));
    if(a.ranks[q]>b.ranks[q]) gains.push([q,a.ranks[q],b.ranks[q]]);
    if(a.ranks[q]<b.ranks[q]) losses.push([q,a.ranks[q],b.ranks[q]]);
  }
  return {gains,losses};
}
function safe(a,b) {
  return !ledger(a,b).losses.length && b.top>=a.top && b.hit>=a.hit && b.mrr+eps>=a.mrr && b.J+eps>=a.J;
}
function gate(a,b) {return safe(a,b) && b.J>a.J+eps;}
function moves(w,order) {
  const list=[];
  for(const i of order) for(const d of [1,-1]) {
    const next=w.slice(); next[i]+=d;
    if(valid(next)) list.push({next,key:w.join('')+':'+(2*i+Number(d>0))});
  }
  return list;
}
function optimize(state,corpus,seed) {
  let randomState=seed>>>0;
  function random() {
    randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;
    return randomState/4294967296;
  }
  const live={}, practice={}, verify={};
  for(const lang of languages) {
    live[lang]=corpus[lang].linkTests;
    practice[lang]=train[lang].concat(live[lang].filter((_,i)=>i%2===0));
    verify[lang]=check[lang].concat(live[lang].filter((_,i)=>i%2===1));
  }
  const cache=new Map();
  function value(w) {
    const key=w.join('');
    if(!cache.has(key)) cache.set(key,score(corpus,practice,w));
    return cache.get(key);
  }
  const initial=state.weights, base=value(initial);
  const better=(a,b)=>safe(base,value(b)) && value(b).J>value(a).J+eps;
  // Try two nearby search orders on identical starting weights and budgets.
  function climb(order) {
    let w=initial, area=0, evaluations=0;
    for(let round=0; round<4; round++) {
      let best=w;
      for(const {next} of moves(w,order)) {
        if(better(best,next)) best=next;
        area+=value(best).J; evaluations++;
      }
      if(best===w) break;
      w=best;
    }
    return {w,order,area:area+(24-evaluations)*value(w).J};
  }
  const current=climb(state.order);
  const alt=climb([...state.order.slice(1),state.order[0]]);
  const meta=better(current.w,alt.w) || (Math.abs(value(current.w).J-value(alt.w).J)<eps &&
    alt.area>current.area+eps) ? alt : current;
  const q={...state.q};
  let w=initial, best=meta.w;
  const future=x=>Math.max(...moves(x,meta.order).map(m=>q[m.key]||0));
  for(let i=0;i<32;i++) {
    const all=moves(w,meta.order);
    const pool=random()<.25 ? all : all.filter(m=>(q[m.key]||0)===future(w));
    const {next,key}=pool[Math.floor(random()*pool.length)];
    const old=q[key]||0, reward=value(next).J-value(w).J;
    q[key]=Number((old+.5*(reward+.9*future(next)-old)).toFixed(7));
    if(!q[key]) delete q[key];
    if(better(best,next)) best=next;
    w=next;
  }
  // Freeze the training winner before touching the validation set. No runner-up on rejection.
  const training=ledger(base,value(best));
  const before=score(corpus,verify,initial), after=score(corpus,verify,best);
  const fixedBefore=score(corpus,check,initial), fixedAfter=score(corpus,check,best);
  const policyFailures=searchFailures(corpus,best,needs);
  const accepted=!policyFailures.length && gate(base,value(best)) && gate(before,after) && languages.every(l=>
    safe(score(corpus,verify,initial,[l]),score(corpus,verify,best,[l])) &&
    safe(score(corpus,check,initial,[l]),score(corpus,check,best,[l])));
  const next=accepted ? {schema:1,generation:state.generation+1,weights:best,order:meta.order,q} : state;
  validateState(next);
  const summary=({n,top,hit,mrr,J})=>({n,top,hit,mrr,J});
  return {next,record:{seed,accepted,policyFailures,configurations:cache.size,weights:initial,candidate:best,
    fixedValidation:{before:summary(fixedBefore),after:summary(fixedAfter),...ledger(fixedBefore,fixedAfter)},
    train:{before:summary(base),after:summary(value(best)),...training},
    validation:{before:summary(before),after:summary(after),...ledger(before,after)}}};
}
if(require.main===module) {
  const raw=read(config),state=JSON.parse(raw);
  validateState(state);
  const full=process.argv.includes('--full');
  const {corpus,checked,hierarchy}=build(full);
  // Block an update before any weight write if a training or enquiry path breaks.
  const trainingEnquiries=require('./check-training-fit.cjs')(full);
  const currentFailures=searchFailures(corpus,state.weights,needs);
  assert(!currentFailures.length,'Current search · '+currentFailures.join(', '));
  const date=new Date(Date.now()+9*3600000).toISOString().slice(0,10).replaceAll('-','');
  const seed=Number(process.env.RSI_SEED || date);
  assert(Number.isSafeInteger(seed) && seed>=0 && seed<=4294967295);
  const fallback=score(corpus,check,defaults);
  const {next,record}=optimize(state,corpus,seed);
  if(process.argv.includes('--write') && record.accepted) {
    assert(full,'Check all destinations with --full before updating');
    assert.equal(raw,read(config));
    fs.writeFileSync(config,JSON.stringify(next)+'\n');
  }
  console.log(JSON.stringify({full,checked,hierarchy,trainingEnquiries,policyQueries:needs.length*languages.length,topics:languages.map(l=>corpus[l].length),fallback:{n:fallback.n,top:fallback.top,hit:fallback.hit},...record},null,2));
}
module.exports={build,gate,score,train,check,optimize,validateState};
