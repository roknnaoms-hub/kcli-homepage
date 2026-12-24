'use strict';
// Offline precondition for the homepage RSI run. Counts fixtures, never visitors or sent mail.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const fit = require('../js/training-fit.js');
const read = path => fs.readFileSync(path,'utf8');

// Exercise the same change handler used in the browser, not just the data model.
function exerciseFinder(home,lang) {
  const card=home.split('<section id="iso-fit"')[1].split('</section>')[0];
  const nodes=Object.fromEntries(Array.from(card.matchAll(/ id="([^"]+)"/g),m=>[m[1],{}]));
  const choices=new Map(), handlers={};
  const groups=Array.from(card.matchAll(/<optgroup\b/g),()=>({
    append(option){choices.set(option.value,option.text);}
  }));
  const links=Array.from(card.matchAll(/<a\b[^>]*data-fit-contact="([^"]+)"[^>]*>/g),
    m=>({dataset:{fitContact:m[1]}}));
  const select=nodes['fit-topic'];
  select.querySelectorAll=q=>q==='optgroup'?groups:[];
  select.addEventListener=(type,fn)=>{handlers[type]=fn;};
  function Option(text,value){this.text=text;this.value=value;}
  const document={
    documentElement:{lang},getElementById:id=>nodes[id],querySelector:()=>null,
    querySelectorAll:q=>q==='[data-fit-contact]'?links:[]
  };
  nodes['fit-card'].hidden=true;
  vm.runInNewContext(read('js/training-fit.js'),{
    document,Option,URLSearchParams,location:{search:''},window:{addEventListener(){}}
  });
  assert.equal(nodes['fit-card'].hidden,false,lang+' · show finder');
  assert.equal(select.value,fit.items[0].key,lang+' · default topic');
  return item=>{
    const [label,question,why]=item[lang], context=lang+' · '+item.key;
    assert.equal(choices.get(item.key),label,context+' · selectable');
    function check() {
      assert.equal(nodes['fit-question'].textContent,question,context+' · problem');
      assert.equal(nodes['fit-why'].textContent,why,context+' · learning rationale');
      assert(nodes['fit-course'].textContent.includes(fit.standard(item.number)),context+' · standard');
      assert.equal(nodes['fit-course'].href,fit.course(item),context+' · course');
      assert.equal(nodes['fit-example'].href,lang==='en'?item.englishExample:item.example,context+' · example');
      for(const kind of ['individual','group']) {
        assert.equal(links.find(l=>l.dataset.fitContact===kind)?.href,fit.contact(item,kind==='group'),context+' · '+kind);
      }
    }
    if(item===fit.items[0]) check();
    select.value=item.key;
    handlers.change();
    check();
  };
}

function checkFit(full) {
  const base = 'https://roknnaoms-hub.github.io/kcli-homepage/';
  const app = new vm.Script(read('js/app.js'));
  const paths = JSON.parse(read('content/paths.json'));
  const keys = new Set(fit.items.map(t=>t.key));
  assert.equal(keys.size,fit.items.length);
  for (const p of paths) assert.equal(fit.lookup(p.slug)?.number,Number(p.standard),p.slug);
  for (const key of ['agent','supervisor','safety','military','public','career','auditor','strategy','knowledge','judgement'])
    assert(keys.has(key),key);
  let destinations=0, drafts=0, finderSelections=0;
  for (const lang of ['ko','en']) {
    const dir = lang==='ko' ? '' : 'en/';
    const home = read(dir+'index.html');
    for (const id of ['iso-fit','fit-topic','fit-example','fit-course','fit-why','fit-preview','fit-draft','copy-draft','clear-draft','inquiry-mail'])
      assert(home.includes('id="'+id+'"'),lang+' '+id);
    assert(home.indexOf('js/training-fit.js?')>=0 && home.indexOf('js/training-fit.js?')<home.indexOf('js/app.js?'));
    assert(home.includes('css/training-fit.css?'));
    assert(home.includes('href="tel:'+(dir?'+821087684192':'01087684192')+'"'));
    const opts = home.split('<select id="inquiry-type">')[1].split('</select>')[0];
    const options = Array.from(opts.matchAll(/<option value="([^"]+)"(?: data-standard="([^"]+)")?/g),
      m => ({value:m[1],dataset:{standard:m[2]}}));
    function simulate(query) {
      const input = {options,value:'course',get selectedOptions(){return options.filter(o=>o.value===this.value);},addEventListener(){}};
      const nodes = {'inquiry-type':input,'inquiry-mail':{},'fit-summary':{},'fit-preview':{},'draft-status':{},'fit-draft':{}};
      const document = {documentElement:{lang,classList:{add(){}}},getElementById:id=>nodes[id],querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
      app.runInNewContext({trainingFit:fit,window:{addEventListener(){}},document,URL,URLSearchParams,location:new URL(query,base+dir)});
      const mail = new URL(nodes['inquiry-mail'].href);
      assert.equal(mail.protocol,'mailto:');
      assert.equal(mail.pathname,'roknaoms@naver.com');
      assert.deepEqual(Array.from(mail.searchParams.keys()),['subject','body']);
      const body = mail.searchParams.get('body');
      const visible = !nodes['fit-preview'].hidden;
      if (visible) assert.equal(nodes['fit-draft'].textContent,body);
      return {option:input.value,body,visible,subject:mail.searchParams.get('subject')};
    }
    const choose=exerciseFinder(home,lang);
    const asks=new Set(), reasons=new Set();
    for (const item of fit.items) {
      const parts=item[lang];
      assert(/^[a-z][a-z-]*$/.test(item.key) && parts.length===4 && parts.every(t=>typeof t==='string' && t.trim()));
      const [label,question,why,ask]=parts;
      assert(why!==question && question.includes('?') && ask.includes('?') && !asks.has(ask),item.key);
      assert(why!==label && why!==ask && !reasons.has(why.trim()),lang+' · topic-specific reason · '+item.key);
      reasons.add(why.trim());
      asks.add(ask);
      choose(item);
      finderSelections++;
      const course='iso-'+item.number;
      const name=fit.standard(item.number);
      assert.equal(options.find(o=>o.value===course)?.dataset.standard,name);
      for(const group of [false,true]){
        const query=fit.contact(item,group);
        assert(query.endsWith('#contact'));
        const result=simulate(query);
        assert.equal(result.option,group?'organization':course);
        assert(result.visible && result.body.includes(ask) && result.subject.includes(name) && result.subject.includes(label),item.key);
        assert(result.body.includes(lang==='ko' ? (group?'참여 인원':'관련 경험') : (group?'Group size':'Experience')));
        drafts++;
      }
      if(!full) continue;
      const example=dir?item.englishExample:item.example;
      for(const href of [example,fit.course(item)]) {
        const url=new URL(href,base+dir);
        assert(url.href.startsWith(base+dir) && url.pathname.endsWith('/'));
        const html=read(url.href.split(/[?#]/)[0].slice(base.length)+'index.html');
        if(url.hash)assert(html.includes('id="'+url.hash.slice(1)+'"'),url.href);
        if(href===fit.course(item)) {
          assert.equal(url.searchParams.get('topic'),item.key);
          assert(html.includes('js/training-fit.js?') && url.hash===(item.number===19011?'#course-process':'#'+course));
        }else if(paths.some(p=>p.slug===item.key)) {
          assert(html.includes(why),item.key+' learning rationale');
          for(const group of [false,true])assert(html.replaceAll('&amp;','&').includes('href="../../'+fit.contact(item,group)+'"'));
          assert(html.includes('href="../../'+fit.course(item).slice(2)+'"'));
        }
        destinations++;
      }
    }
    for(const query of ['?course=iso-9001&topic=unlisted','?course=iso-9001&topic=ai-review',
      '?course=organization&focus=iso-9001&topic=privacy','?course=organization&focus=unlisted&topic=unlisted']){
      const test=simulate(query);
      assert(!test.visible && !test.body.includes('unlisted'));
    }
  }
  return {topics:keys.size, languages:2, finderSelections, drafts, destinations};
}
module.exports=checkFit;
if(require.main===module)console.log(JSON.stringify(checkFit(true)));
