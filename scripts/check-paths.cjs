// Local checks. No web requests, form submission, cookies or LMS access.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const {rank}=require('../js/topic-search.js');
const {corpus,checked}=require('./rsi-daily.cjs').build(true);
const {weights}=JSON.parse(read('js/topic-weights.json'));
const data=JSON.parse(read('content/paths.json'));
let count=0,searches=0,links=0,filters=0;
for(const lang of ['ko','en']){
 const dir=lang==='ko'?'':'en/';
 const home=read(dir+'index.html');
 const picker=read(dir+'paths/index.html');
 const options=[...home.match(/<select id="inquiry-type">([\s\S]+?)<\/select>/)[1].matchAll(/<option value="([a-z0-9-]+)"(?: data-standard="([^"]+)")?/g)].map(m=>({value:m[1],dataset:{standard:m[2]}}));
 const topics=corpus[lang].filter(t=>t.id.startsWith('path-'));
 assert.equal(topics.length,data.length+1);
 for(const d of topics){
   assert.equal(rank(corpus[lang],d.title,weights)[0]?.id,d.id,d.title);searches++;
 }
 const buttons=[...picker.matchAll(/data-group="([^"]+)"/g)].map(m=>({dataset:{group:m[1]},setAttribute(){},addEventListener(k,f){this.trigger=f;}}));
 const cards=[...picker.matchAll(/data-category="([^"]+)"/g)].map(m=>({dataset:{category:m[1]}}));
 assert.equal(cards.length,data.length);assert.equal(buttons.length,4);
 const bar={querySelectorAll:()=>buttons};
 vm.runInNewContext(read('js/paths.js'),{document:{documentElement:{lang},querySelector:k=>k==='.filters'?bar:{},querySelectorAll:()=>cards}});
 for(const btn of buttons){
    btn.trigger();const group=btn.dataset.group;
    assert.equal(cards.filter(c=>!c.hidden).length,data.filter(d=>group==='all'||d.category===group).length);filters++;
 }
 function draft(url){
    const select={options, value:'course', get selectedOptions(){return options.filter(o=>o.value===this.value);},addEventListener(){}};
    const mail={};
    const document={documentElement:{lang,classList:{add(){}}},getElementById:id=>({'inquiry-type':select,'inquiry-mail':mail})[id],querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
    vm.runInNewContext(read('js/app.js'),{window:{addEventListener(){}},document,URL,URLSearchParams,location:url});
    assert(mail.href.startsWith('mailto:roknaoms@naver.com?'));
    return [select.value,new URL(mail.href).searchParams.get('body')];
 }
 for(const item of [{slug:''},...data]){
    const path=dir+'paths/'+(item.slug?item.slug+'/':'');
    const src=read(path+'index.html');
    const base='https://roknnaoms-hub.github.io/kcli-homepage/';
    const routes=[...src.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>new URL(m[1].replaceAll('&amp;','&'),base+path));
    for(const url of routes){
      assert(url.href.startsWith(base));
      const dest=url.pathname.slice(new URL(base).pathname.length);
      const html=read(dest+(dest===''||dest.endsWith('/')?'index.html':''));
      if(url.hash)assert(html.includes('id="'+url.hash.slice(1)+'"'),url.href);links++;
    }
    if(!item.slug)continue;
    assert(picker.includes('href="./'+item.slug+'/"'));
    const contacts=routes.filter(url=>url.searchParams.has('course'));
    assert.equal(contacts.length,2);
    for(const [i,url] of contacts.entries()){
       assert.equal(url.hash,'#contact');
       const [option,body]=draft(url);
       assert.equal(option,i?'organization':'iso-'+item.standard);
       assert(body.includes(item.standard));count++;
    }
 }
 assert(!draft(new URL('https://example.invalid/?course=organization&focus=invalid-test'))[1].includes('invalid-test'));
}
console.log(JSON.stringify({links,searches,filters,drafts:count,searchDestinations:checked}));
