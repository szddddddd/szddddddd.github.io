"""Optional type subsetting. Supply the variable NotoSerifSC[wght].ttf.
Requires a recent fonttools[woff], Python 3.10+, and a built dist directory."""
from pathlib import Path
from html.parser import HTMLParser
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
import argparse
import re

root=Path(__file__).resolve().parents[1]
out=root/'public'/'fonts'/'noto-serif-sc'
parser=argparse.ArgumentParser()
parser.add_argument('font',type=Path)
parser.add_argument('--only',choices=['name','headings','technical','reading'])
options=parser.parse_args()

class Headings(HTMLParser):
    def __init__(self):
        super().__init__()
        self.open=False
        self.text=''
    def handle_starttag(self,t,attrs):
        if t in ('h1','h2','h3','h4'):
            self.open=True
    def handle_endtag(self,t):
        if t in ('h1','h2','h3','h4'):
            self.open=False
    def handle_data(self,d):
        if self.open:
            self.text+=d


def export(name,weight,chars):
    if options.only and name!=options.only:return
    f=TTFont(options.font,recalcTimestamp=False)
    opts=subset.Options()
    opts.layout_features=[]
    opts.name_IDs=['*']
    sub=subset.Subsetter(options=opts)
    sub.populate(text=''.join(sorted(chars)))
    sub.subset(f)
    if 'fvar' in f:
        instantiateVariableFont(f,{'wght':weight},inplace=True)
    # Name derivatives independently from the upstream distribution.
    family='Seaside Serif SC '+name.title()
    for rec in f['name'].names:
        if rec.nameID in (1,3,4,6,16,17,2):
            rec.string={1:family,2:'Regular',3:family+' Regular',4:family+' Regular',
                        6:family.replace(' ','')+'-Regular',16:family,17:'Regular'}[rec.nameID].encode(rec.getEncoding())
    f.flavor='woff2'
    target=out/(name+'.woff2')
    missing=''.join(c for c in chars if ord(c) not in f.getBestCmap())
    f.save(target)
    print(name,len(chars),'characters',target.stat().st_size,'bytes','missing',missing)

name=set('宋梓冬')
export('name',650,name)
def headings(directory):
    text=''
    for page in (root/'dist'/directory).rglob('index.html'):
        dom=Headings()
        dom.feed(page.read_text('utf-8'))
        text+=dom.text
    assert len(text)>200,'Build the site first'
    return set(re.findall('[一-龥]',text))-name

if options.only in (None,'headings','technical'):
    regular=headings('zh')
    export('headings',550,regular)
    if options.only!='headings':
        export('technical',550,headings('paper-analysis')-regular)
if options.only in (None,'reading'):
    text=''.join(f.read_text('utf-8') for f in (root/'src/data/essays').glob('*.json'))
    export('reading',430,set(re.findall('[一-龥、。：“”‘’《》〈〉；（）？！…，—]',text)))
