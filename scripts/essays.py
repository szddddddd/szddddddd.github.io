"""Regenerate the four Chinese reading editions with Python and PyMuPDF.

Run at repository root. Paragraphs are reconstructed from the first-line
indentation of each document. Positions below refer only to these original
PDFs. Refuse changed input or a missing paragraph instead of losing text.
"""
import hashlib
import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT/'src'/'data'/'essays'
DEST.mkdir(exist_ok=True)
# First three lines contain the original title, subtitle and/or byline.
# Repeated running headers with student numbers are excluded.
EDITION = {
    'global-knowledge': dict(
        sha='0aa4a6b32640cfac71fcb014f2ea9f51c914bef9c59ef96a3ad846f1a0acf548',lines=182,indent=123,
        heads=[3,14,42,78,121,149,163],subheads=[45,61,82,94,107,124,134,142],
        keywords=13,refs=(164,181),footnotes=[],
    ),
    'city-of-sadness': dict(
        sha='472b4ca4a7e2a34f49f7c78a8ca57a513f6abd4b89c4d7efd82aa7113c08f3ae',lines=302,indent=123,
        heads=[3,34,107,168,233,256,284],subheads=[35,60,78,108,127,151,169,198,212],
        refs=(257,283),footnotes=[
            (11,13),(54,57),(70,73),(86,88),(102,105),(118,119),
            (133,133,147,149),(174,176),(177,178),(192,193),
            (219,221),(222,223,236,236),(237,239)
        ],
    ),
    'steel-piano': dict(
        sha='8b9270df101afbc5ee01b59d3ed7d59e56cac0688196da5d54d81de2f2094153',lines=161,indent=123,
        heads=[3,12,17,33,92,144,155],subheads=[39,51,64,105,128],
        keywords=11,refs=(156,160),footnotes=[(27,27),(42,42),(71,72),(102,102),(103,103),(118,118)],
    ),
    'existentialism': dict(
        sha='565e03263e0c96372e0958471feba4c583dd6bab972a3e527522c6dc0564a85f',lines=87,indent=111,
        heads=[7,40],subheads=[],footnotes=[],headers=[39,83],conclusion=77,
    ),
}


def join(a,b):
    # A line boundary is not a space in Chinese. Preserve breaks between
    # Latin words, except in URLs and hyphenated words.
    space = (' ' if a and b and re.search('[A-Za-z0-9.)’”]$',a) and re.match('[A-Za-z0-9(“]',b)
             and not re.search(r'https?://\S+$',a) else '')
    return a+space+b


def compact(s):
    return re.sub(r'\s+','',s)


def make_book(slug,spec):
    file = ROOT/'public'/'humanities'/(slug+'.pdf')
    assert hashlib.sha256(file.read_bytes()).hexdigest() == spec['sha'], 'Review changes to '+slug
    doc = pymupdf.open(file)
    rows = []
    for page in doc:
        assert not page.get_images()
        for block in page.get_text('dict',flags=0)['blocks']:
            for line in block['lines']:
                spans=line['spans']
                text=''.join(s['text'] for s in spans).strip()
                if text:
                    rows.append((text,round(line['bbox'][0]),spans))
    assert len(rows) == spec['lines']
    note_rows,notes={},[]
    for num,intervals in enumerate(spec['footnotes'],1):
        line_numbers=[j for start,end in zip(intervals[::2],intervals[1::2]) for j in range(start,end+1)]
        note=''
        for j in line_numbers:
            note=join(note,rows[j][0])
            note_rows[j]=num
        notes.append(note)

    blocks=[]
    orig=[]
    citations=0
    for n,(text,x,spans) in enumerate(rows):
        if n < 3 or n in spec.get('headers',[]) or n in note_rows:
            continue
        orig.append(text)
        sentence=''
        for s in spans:
            t=s['text']
            if s['size']<8 and t.strip():
                assert re.fullmatch(r'\d+|\[\d+\]|[①②]', t.strip()), (slug,n,t)
                citations+=1
                t='{{'+str(citations)+'|'+t.strip()+'}}'
            sentence+=t
        sentence=sentence.strip()
        start,end=spec.get('refs',(-1,-1))
        kind=None
        if n in spec['heads']:
            kind='h2'
        elif n in spec['subheads']:
            kind='h3'
        elif n==spec.get('keywords'):
            kind='keywords'
        elif start<=n<=end:
            if re.match(r'^\[\d+\]',text):
                kind='reference'
        elif not blocks or blocks[-1]['kind'] in ['h2','h3'] or x==spec['indent']:
            kind='p'
        if kind:
            blocks.append(dict(kind=kind,text=sentence))
            if n==spec.get('conclusion'):
                blocks[-1]['anchor']='conclusion'
        else:
            assert blocks[-1]['kind'] in ('p','reference')
            blocks[-1]['text']=join(blocks[-1]['text'],sentence)

    rendered=''.join(re.sub(r'\{\{\d+\|([^}]+)\}\}',r'\1',block['text']) for block in blocks)
    assert compact(''.join(orig))==compact(rendered)
    assert compact(''.join(rows[j][0] for j in sorted(note_rows)))==compact(''.join(notes))
    assert not re.search(r'\d{8,}',rendered)
    paragraphs=[b for b in blocks if b['kind']=='p']
    references=sum(b['kind']=='reference' for b in blocks)
    assert citations==(len(notes) or references)
    result=dict(pages=len(doc),blocks=blocks,notes=notes,characters=len(re.findall(r'[一-龥]',''.join(p['text'] for p in paragraphs))))
    target=DEST/(slug+'.json')
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
    print(slug, 'pages',len(doc),'paragraphs',len(paragraphs),'references',references,'citations',citations,'text verified')


if __name__=='__main__':
    for name,definition in EDITION.items():
        make_book(name,definition)
