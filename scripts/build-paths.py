"""Generate approved public learning paths only. No network, publishing or private data."""
from pathlib import Path
from datetime import date
from html import escape as esc
import hashlib, json, re, sys
from xml.etree import ElementTree as ET

root=Path(__file__).resolve().parents[1]
def read(p):
    return (root/p).read_text(encoding='utf-8')
def require(test,reason):
    if not test: raise SystemExit(reason)
def sub(s,old,new):
    require(s.count(old)==1,'Check insertion point '+old[:72])
    return s.replace(old,new)
def managed(s,tag,body,before):
    a,b='<!-- '+tag+' -->','<!-- /'+tag+' -->'
    if a not in s: s=sub(s,before,a+b+'\n'+before)
    require(s.count(a)==s.count(b)==1 and s.index(a)<s.index(b),tag)
    return s.split(a)[0]+a+'\n'+body+'\n'+b+s.split(b)[1]

data=json.loads(read('content/paths.json'))
require(isinstance(data,list) and data,'No entries')
standards={'9001','14001','45001','22301','27001','27701','42001','53001','19011'}
groups={'audit':('심사와 성과','Audits & performance'),'digital':('AI와 정보 관리','AI & information'),'operations':('현장 운영','Operations')}
seen=set()
for d in data:
    require(set(d)=={'slug','standard','category','date','ko','en','fit'},'Unexpected or missing fields')
    slug=d['slug']
    require(re.fullmatch(r'[a-z][a-z0-9-]{0,55}',slug) and slug not in seen,'Invalid or duplicate id')
    seen.add(slug)
    require(d['standard'] in standards and d['category'] in groups,'Unknown course or category')
    require(date.fromisoformat(d['date']).isoformat()==d['date'],'Invalid date')
    fit=d['fit']
    require(set(fit)=={'ko','en','keywords'},'Missing training guidance '+slug)
    require(isinstance(fit['keywords'],str) and 0<len(fit['keywords'])<500,'Check search terms '+slug)
    for k in ('ko','en'):
        notes=fit[k]
        require(isinstance(notes,list) and len(notes)==4 and all(isinstance(x,str) and x.strip() and len(x)<600 and not re.search(r'[<>\x00-\x1f\u2028\u2029]',x) for x in notes),'Invalid guidance '+slug)
        t=d[k]
        require(isinstance(t,list) and len(t)==4 and all(isinstance(x,str) and x.strip() and len(x)<1200 and not re.search(r'[<>\x00-\x1f\u2028\u2029]',x) for x in t),'Invalid '+k+' fields '+slug)
        require(len(t[1])<=75 and not re.search(r'["\\\\]',t[0]+t[1]),'Use a plain search label')
base='https://roknnaoms-hub.github.io/kcli-homepage/'
out={}
def iso(n):
    return ('ISO/IEC ' if n in ('27001','27701','42001') else 'ISO/UNDP ' if n=='53001' else 'ISO ')+n
def row(key,path,ko,en,extra):
    args=','.join(json.dumps(v,ensure_ascii=False) for v in [ko,en,extra])
    return "    add('"+key+"','./"+path+"/',"+args+");"
rows=[row('path-finder','paths','목적별 교육 찾기','Find training by goal','과정추천 맞춤교육 과정찾기 교육추천 course finder learning paths')]
for d in data:
    keywords=d['ko'][0]+' '+d['en'][0]
    if d['slug']=='continuity':
        keywords+=' ISO 22301:2019 BIA MTPD RTO RPO 업무영향분석 사업영향분석 최대허용중단기간 목표복구시간 목표복구시점 복구목표시간 복구목표시점 업무연속성 재난대응 복구 가이드 인포그래픽 모의훈련 business impact analysis maximum tolerable period of disruption recovery time objective recovery point objective disaster recovery guide'
    keywords+=' '+d['fit']['keywords']
    rows.append(row('path-'+d['slug'],'paths/'+d['slug'],d['ko'][1],d['en'][1],keywords))
code=read('js/topic-search.js')
old=[x for x in code.splitlines() if x.startswith("    add('path-")]
require(not old or all(any(x.split(',')[0]==y.split(',')[0] for y in rows) for x in old),'A published entry cannot be silently removed')
# Keep the existing search order, including any topics published after the paths.
block='\n'.join(rows)+'\n'
if old:
    out['js/topic-search.js']=sub(code,'\n'.join(old)+'\n',block)
else:
    out['js/topic-search.js']=sub(code,'    return docs;',block+'    return docs;')
rev=hashlib.sha256(out['js/topic-search.js'].encode()).hexdigest()[:10]
# Rebuild the browser's case guidance from the same records as the static pages.
template=read('js/training-fit.js')
start,end='  // BEGIN generated cases','  // END generated cases'
require(template.count(start)==template.count(end)==1 and template.index(start)<template.index(end),'Training case boundaries')
def compact(value):return json.dumps(value,ensure_ascii=False,separators=(',',':'))
lines=[]
for d in sorted(data,key=lambda item:item['slug']!='repeat-claims'):
    lines.append("  add('"+d['slug']+"',"+d['standard']+",\n    "+compact(d['fit']['ko'])+",\n    "+compact(d['fit']['en'])+");")
out['js/training-fit.js']=template.split(start)[0]+start+'\n'+'\n'.join(lines)+'\n'+end+template.split(end)[1]
fit_rev=hashlib.sha256(out['js/training-fit.js'].encode()).hexdigest()[:10]
def link_fit(s):
    updated=re.sub(r'js/training-fit\.js\?v=[a-z0-9-]+','js/training-fit.js?v='+fit_rev,s)
    require('js/training-fit.js?v='+fit_rev in updated,'Missing training guidance script')
    return updated
last=max(x['date'] for x in data)
sitemap=read('sitemap.xml')
require(set(re.findall(r'/kcli-homepage/(?:en/)?paths/([a-z0-9-]+)/</loc>',sitemap))<=seen,'Existing page would be orphaned')
urls=[]
def page(slug,ttl,summary,body,dt):
    tail='paths/'+(slug+'/' if slug else '')
    path=prefix+tail
    other=('' if en else 'en/')+tail
    dest=path+'index.html'
    marker='<!-- KCLI paths · generated -->'
    if (root/dest).exists(): require(marker in read(dest),'Page already exists '+dest)
    rel='../'*path.count('/')
    top='../../' if slug else '../'
    langlink=rel+other
    extra_css=''
    if slug=='continuity':
        ttl='ISO 22301 · '+ttl+' · BIA, MTPD, RTO, RPO'
        extra_css=f'\n<link rel="stylesheet" href="{rel}css/continuity.css">'
    out[dest]=f'''<!doctype html>
<html lang="{lang}">
<head>
{marker}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{ttl} | KCLI</title>
<meta name="description" content="{summary}">
<link rel="canonical" href="{base+path}">
<link rel="alternate" hreflang="ko" href="{base+tail}">
<link rel="alternate" hreflang="en" href="{base}en/{tail}">
<link rel="icon" href="{rel}assets/kcli-mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="{rel}css/paths.css">{extra_css}
<script src="{rel}js/paths.js" defer></script>
</head>
<body>
<a class="skip" href="#main">{tr('본문 바로가기','Skip to content')}</a>
<header><div class="width"><a class="brand" href="{top}"><img src="{rel}assets/kcli-mark.svg" width="36" height="28" alt="">KCLI</a>
<nav><a href="{top}iso-auditor-training/">{tr('과정 비교','Courses')}</a><a href="{langlink}" hreflang="{tr('en','ko')}" lang="{tr('en','ko')}">{tr('English','한국어')}</a></nav></div></header>
<main class="width" id="main">{body}</main>
<footer class="width"><a href="{top}">{tr('한국사이버리터러시연구원','Korea Cyber Literacy Institute')}</a><a href="{top}#contact">{tr('교육 문의','Contact')}</a></footer>
</body></html>
'''
    urls.append(f'  <url><loc>{base+path}</loc><lastmod>{dt}</lastmod></url>')
for en in (False,True):
    prefix,lang=('en/','en') if en else ('','ko')
    def tr(k,e):return e if en else k
    finder=tr('목적별 교육 찾기','Find training by goal')
    idx=prefix+'index.html'
    s=read(idx)
    if 'data-path-entry' not in s:
        s=sub(s,'        <div class="topic-finder"',f'        <p class="hero-theme" data-path-entry><a href="./paths/">{finder} →</a></p>\n        <div class="topic-finder"')
    if 'value="iso-19011" data-standard=' not in s:
        opt='<option value="iso-9001" data-standard='
        s=sub(s,opt,'<option value="iso-19011" data-standard="ISO 19011">'+tr('ISO 19011 교육 문의','ISO 19011 training')+'</option>\n              '+opt)
    menu='<div class="path-links"><a href="./paths/">'+finder+'</a></div>'
    before='      <div class="learning-layout">'
    if before not in s: before='      <div class="learning-grid">'
    h=s.index('id="learning-title"')
    s=s[:h]+managed(s[h:],'learning-paths',menu,before)
    s=re.sub(r'js/topic-search\.js\?v=[a-z0-9-]+','js/topic-search.js?v='+rev,s)
    require('js/topic-search.js?v='+rev in s,'Search file not linked')
    out[idx]=link_fit(s)
    for guide in ('iso-auditor-training/','iso-19011-classroom/'):
        guide_path=prefix+guide+'index.html'
        out[guide_path]=link_fit(read(guide_path))
    intro=tr('해결하려는 업무를 고르세요. 짧은 사례로 판단을 연습하고 관련 교육을 알아볼 수 있습니다.','Choose a task, try a short case and explore the training that fits your work.')
    buttons=''.join(f'<button type="button" data-group="{g}" aria-pressed="{str(g=="all").lower()}">{esc(tr(*label))}</button>' for g,label in {'all':('전체','All'),**groups}.items())
    cards=[]
    for i,d in enumerate(data,1):
        slug,n=d['slug'],d['standard']
        goal,title,question,answer=map(esc,d[lang])
        label=iso(n)
        detail='../../iso-19011-classroom/#course-process' if n=='19011' else '../../iso-auditor-training/#iso-'+n
        detail=detail.replace('#','?topic='+slug+'#')
        why=esc(d['fit'][lang][2],quote=False)
        clauses='../../'+('clauses/' if en else '')+'#iso-'+n+'-clauses'
        related=[a for a in data if a['slug']!=slug and (a['category']==d['category'] or a['standard']==n)]
        more=''.join(f'<a href="../{a["slug"]}/">{esc(a[lang][1])} ↗</a>' for a in related[:2])
        cards.append(f'''<a class="card" data-category="{d['category']}" href="./{slug}/"><span class="meta">{label}<span aria-hidden="true">↗</span></span><h2>{goal}</h2><span class="sub">{title}</span></a>''')
        case_intro=f'''<p class="kicker">{label} · {tr('가상 사례','Illustrative case')}</p>
<h1>{title}</h1><p class="lead">{question}</p>
<details><summary>{tr('검토 예시 보기','Compare your reasoning')}</summary><p>{answer}</p></details>
'''
        lesson=''
        if slug=='continuity':
            rel='../../../' if en else '../../'
            lesson=read('content/continuity.'+lang+'.html').format(intro=case_intro,assets=rel+'assets/iso22301/')
            case_intro=''
        body=f'''<a class="back" href="../">← {finder}</a>
{lesson}<div class="case"><article>{case_intro}<h2>{tr('함께 읽을 자료','Further reading')}</h2><div class="related"><a href="{clauses}">{label} {tr('조항 살펴보기','clauses')} ↗</a>{more}</div></article>
<aside><p class="kicker">{tr('관련 교육','Training')}</p><h2>{label}</h2><p>{why}</p>
<a class="detail" href="{detail}">{tr('교육 내용 확인','Course details')} →</a>
<a class="action" href="../../?course=iso-{n}&amp;topic={slug}#contact">{tr('개인 교육 문의','Individual enquiry')}</a>
<a class="action secondary" href="../../?course=organization&amp;focus=iso-{n}&amp;topic={slug}#contact">{tr('기업·기관 교육 문의','Group enquiry')}</a>
<small>{tr('일정과 비용은 문의하실 수 있습니다. 메일 앱에서 직접 보내기 전에는 접수되지 않습니다.','Ask about dates and fees. Only sending the email in your mail app submits an enquiry.')}</small></aside></div>'''
        page(slug,title,question,body,d['date'])
    page('',finder,intro,f'''<p class="kicker">{tr('실무 사례로 시작하는 ISO 교육','Applied ISO training')}</p><h1>{finder}</h1>
<p class="lead">{intro}</p><div class="filters" hidden role="group" aria-label="{tr('주제 선택','Filter by topic')}">{buttons}</div>
<p class="sr" role="status"></p><div class="grid">{''.join(cards)}</div>
<div class="end"><h2>{tr('어떤 과정을 고를지 고민되시나요?','Not sure where to start?')}</h2><a href="../?course=course#contact">{tr('교육 상담 문의','Ask KCLI')} →</a></div>''',last)
sitemap=managed(sitemap,'learning-paths','\n'.join(urls),'</urlset>')
for p in ('','en/'):
    sitemap=re.sub('(<loc>'+re.escape(base+p)+r'</loc><lastmod>)([0-9-]+)',lambda m:m[1]+max(m[2],last),sitemap)
locations=[e.text for e in ET.fromstring(sitemap).iter() if e.tag.endswith('}loc')]
require(len(set(locations))==len(locations),'Duplicate sitemap URL')
out['sitemap.xml']=sitemap
require(sys.argv[1:] in ([],['--check']),'Use --check or no argument')
diff=[p for p,s in out.items() if not (root/p).exists() or read(p)!=s]
if '--check' in sys.argv:require(not diff,'Out of sync '+str(diff))
else:
    for p in diff:
        (root/p).parent.mkdir(parents=True,exist_ok=True)
        (root/p).write_text(out[p],encoding='utf-8')
print(len(data),'entries',len(urls),'pages',len(diff),'changed')
