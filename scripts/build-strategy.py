"""Refresh KCLI's bilingual study panels from two local dashboard checkouts.

Run from kcli-homepage with the other repositories alongside it:
  python3 scripts/build-strategy.py [--check]
Or pass --sun PATH and --tactics PATH to their roots. No network or JS execution.
Review the diff and bump asset versions when changing JS or CSS.
"""
import argparse
import csv
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
START, END = '<!-- strategy-data:start -->', '<!-- strategy-data:end -->'
FAMILIES = ['Working from strength', 'Working through disagreement',
            'Taking the initiative', 'Deciding under uncertainty',
            'Working alongside partners', 'When resources are constrained']
PRINCIPLES = {
    '기만·은폐': 'Deception and concealment', '간접 접근': 'Indirect approach',
    '시간·기회': 'Timing and opportunity', '자원·보존': 'Conserving resources',
    '인식·심리': 'Perception and psychology', '정보·탐색': 'Information gathering',
    '조건·환경 전환': 'Changing the conditions', '핵심·구조': 'Structural dependencies',
    '주도권·관계': 'Initiative and relationships', '연계·복합': 'Combined actions'
}


def read_inputs(sun, tactics):
    data = (sun / 'src/data/chapters.js').read_text(encoding='utf8').strip()
    # Only parse the current literal array. Reject unfamiliar source formats.
    if not data.startswith('export const chapters ='):
        raise ValueError('Unrecognised chapter export')
    body = data.split('=', 1)[1].strip().removesuffix(';')
    chapters = json.loads(re.sub(r'^(\s+)(\w+):', r'\1"\2":', body, flags=re.M))
    graph = json.loads((tactics / 'data/ontology.json').read_text(encoding='utf8'))
    original = json.loads((tactics / 'data/stratagems.json').read_text(encoding='utf8'))
    nodes = {n['id']: n for n in graph['nodes']}
    moves = [n for n in nodes.values() if n['type'] == 'Stratagem']
    if len(chapters) != 13 or len(moves) != 36 or [n['original'] for n in moves] != original:
        raise ValueError('Review source count, order and ontology consistency')
    with (ROOT / 'scripts/strategy-prompts.csv').open(encoding='utf8') as f:
        prompts = list(csv.DictReader(f))
    if len(prompts) != 49 or len({p['title_zh'] for p in prompts}) != 49:
        raise ValueError('Expected one paired prompt per chapter and stratagem')
    for i, row in enumerate(chapters + moves):
        chapter = i < 13
        number = i + 1 if chapter else i - 12
        expected = ('chapter-' if chapter else 'stratagem-') + f'{number:02d}'
        src = row if chapter else row['original']
        title = src['titleHanja' if chapter else '정체자']
        if (row['id'] != expected or row['number'] != number or
                title != prompts[i]['title_zh'] or not all(prompts[i].values())):
            raise ValueError(f'Review {expected} and the corresponding bilingual prompt')
        if not chapter:
            family = (number - 1) // 6 + 1
            if (row['familyId'] != f'family-{family}' or src['계번호'] != number or
                    src['계열'] != nodes[row['familyId']]['label'] or row['label'] != src['한글명']):
                raise ValueError(f'Inconsistent family or name for {expected}')
            row['principles'] = [nodes[e['target']]['label'] for e in graph['edges']
                                 if e['source'] == expected and e['relation'] == 'usesPrinciple']
            if not row['principles']:
                raise ValueError(f'Missing principles for {expected}')
        row['study'] = prompts[i]
    return chapters, moves


def entry(row, en):
    n, p = row['number'], row['study']
    chapter = 'titleKo' in row
    zh = escape(p['title_zh'])
    ko = escape(row['titleKo'] if chapter else row['label'])
    title = escape(p['topic_en']) if en else ko
    if chapter:
        label = f'Chapter {n}' if en else f'제{n}편'
        subtitle = escape(row['subtitle'])
        interpretation = escape(row['corePrinciple'])
        original = escape(row['original'])
        extra = f'<p lang="ko">{escape(row["reading"])}</p><p lang="ko">{escape(row["translation"])}</p>'
        tags = ' · '.join(map(escape, row['keywords']))
        caption = 'Passage, Korean reading and translation' if en else '원문·독음·해석'
        family = ''
    else:
        src = row['original']
        idx = (n - 1) // 6
        group = escape(src['계열'])
        family = group + (' · ' + FAMILIES[idx] if en else '')
        label = (f'Stratagem {n} · ' if en else f'제{n}계 · ') + family
        subtitle = '직역 · ' + escape(src['직역'])
        interpretation = escape(src['현대적 해석'])
        original = escape(src['원전 구절'].split('원문: ')[1])
        caption = 'Passage and Korean account' if en else '원문·고사와 출처 유형'
        extra = f'<p lang="ko">{escape(src["대표 출처/고사"])}</p><p lang="ko">{escape(src["출처유형"])}</p>'
        tags = ('Principles · ' if en else '전략 원리 · ') + ' · '.join(PRINCIPLES[t] if en else escape(t) for t in row['principles'])
    if en:
        interpretation = escape(p['summary_en'])
        subtitle = f'{ko} · {subtitle.removeprefix("직역 · ")}'
    heading = 'h3' if en else 'h4'
    question = escape(p['question_en' if en else 'question_ko'])
    prompt = 'KCLI discussion' if en else 'KCLI 토론 질문'
    tags_lang = 'ko' if chapter or not en else 'en'
    return f"""<article class="classic-entry" id="{escape(row['id'])}" data-family="{family}" data-name="{title}">
  <div class="classic-number">{label}</div>
  <{heading}>{title} <span lang="zh-Hant">{zh}</span></{heading}>
  <p class="classic-sub" lang="ko">{subtitle}</p>
  <p>{interpretation}</p>
  <p class="classic-tags" lang="{tags_lang}">{tags}</p>
  <details><summary>{caption}</summary><p lang="zh-Hant">{original}</p>{extra}</details>
  <p class="classic-question"><strong>{prompt}</strong>{question}</p>
</article>"""


def render(books, en):
    fragments = []
    for key, rows in zip(('suntzu', 'stratagems'), books):
        body = '\n'.join(entry(r, en) for r in rows)
        fragments.append(f'<div class="classic-book" id="{key}">\n{body}\n</div>')
    return '\n'.join(fragments)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sun', type=Path, default=ROOT.parent / '21c-suntzu-portal')
    parser.add_argument('--tactics', type=Path, default=ROOT.parent / '36-tactics')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    books = read_inputs(args.sun, args.tactics)
    pending = {}
    for en, page in enumerate(('index.html', 'en/reading/index.html')):
        path = ROOT / page
        html = path.read_text(encoding='utf8')
        if html.count(START) != 1 or html.count(END) != 1 or html.index(START) > html.index(END):
            raise ValueError(f'Check the strategy data markers in {page}')
        data = START + '\n' + render(books, en) + '\n' + END
        updated = html[:html.index(START)] + data + html[html.index(END) + len(END):]
        if updated != html:
            pending[path] = updated
    # Generate exact-name lookups without affecting ranking for other topics.
    path = ROOT / "js/topic-search.js"
    js = path.read_text(encoding='utf8')
    start, end = '// strategy-names:start', '// strategy-names:end'
    if js.count(start) != 1 or js.count(end) != 1 or js.index(start) > js.index(end):
        raise ValueError('Check the reading name markers')
    names = [[r['id'], r.get('titleKo') or r['label'], r['study']['title_zh'], r['study']['topic_en']]
             for book in books for r in book]
    rows = ',\n'.join('      ' + json.dumps(r, ensure_ascii=False) for r in names)
    updated = js[:js.index(start)] + start + '\n' + rows + '\n      ' + js[js.index(end):]
    if updated != js:
        pending[path] = updated
    if args.check and pending:
        raise SystemExit('Out of sync: ' + ', '.join(str(p) for p in pending))
    for path, updated in pending.items():
        path.write_text(updated, encoding='utf8')
    print('13 chapters, 36 stratagems, 6 families, 49 paired prompts. Files changed:', len(pending))


if __name__ == '__main__':
    main()
