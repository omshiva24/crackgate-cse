'''Build the CrackGATE CSE question bank: official question images + official answer keys + own subject labels.'''
import json, re, glob, os, shutil, collections
SRC = '/home/claude/gsrc/gate-pyq'; OUT = '/home/claude/crackgate-cse/data'
Q = [q for q in json.load(open(f'{SRC}/data/questions.json')) if int(q['paper_id'].split('-')[1]) >= 2016]
SUBJ = json.load(open('subjects.json'))

def parse(a, typ):
    a = a.strip()
    if a.upper() == 'MTA': return {'k': 'mta'}
    alts = re.split(r'\s+(?:OR|or)\s+', a)
    if typ == 'NAT':
        rng = []
        for x in alts:
            m = re.fullmatch(r'(-?[\d.]+)\s*(?:to|:)\s*(-?[\d.]+)', x)
            if not m: raise ValueError(a)
            lo, hi = float(m.group(1)), float(m.group(2)); rng.append([min(lo, hi), max(lo, hi)])
        return {'k': 'nat', 'r': rng}
    sets = []
    for x in alts:
        s = sorted(set(re.findall(r'[A-D]', x)))
        if not s: raise ValueError(a)
        sets.append(''.join(s))
    if typ == 'MCQ': return {'k': 'mcq', 'o': sets}          # any listed option is accepted
    return {'k': 'msq', 'o': sets}                             # exact set must match one of the accepted sets

bank = []; c = collections.Counter()
for q in Q:
    pid = q['paper_id']; y = int(pid.split('-')[1]); st = pid.split('-')[2] if pid.count('-') == 2 else ''
    imgs = sorted(glob.glob(f"{SRC}/site-assets/q/{q['question_id']}-*.webp"), key=lambda f: int(f.rsplit('-', 1)[1].split('.')[0]))
    for i, f in enumerate(imgs, 1): shutil.copyfile(f, f"{OUT}/img/{q['question_id']}-{i}.webp")
    typ = q['question_type']; ans = parse(q['official_answer'], typ)
    if typ == 'MSQ' and ans['k'] == 'mcq': raise SystemExit(q['question_id'])
    bank.append({'id': q['question_id'], 'y': y, 's': st.replace('S', '') or None, 'n': int(q['source_question_number']), 't': typ, 'm': int(q['marks']),
                 'sub': SUBJ[q['question_id']], 'a': ans, 'img': len(imgs)})
    c[(typ, ans['k'])] += 1
bank.sort(key=lambda b: (-b['y'], b['s'] or '', b['n']))
json.dump({'source': 'Official GATE CS question papers (IISc/IITs) and official final answer keys, 2016-2026', 'questions': bank},
          open(f'{OUT}/bank.json', 'w'), separators=(',', ':'))
print(len(bank), c, 'images', len(os.listdir(f'{OUT}/img')))
print(collections.Counter(b['sub'] for b in bank))
for b in bank:
    if b['id'] in ('CS-2023-Q27', 'CS-2019-Q52', 'CS-2020-Q17', 'CS-2019-Q22', 'CS-2016-S1-Q18'): print(b)
