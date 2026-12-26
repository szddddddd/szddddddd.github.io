"""Create two illustrated, three-page portfolios from the current dist/.

Needs Playwright for Python, Chrome and PyMuPDF 1.26.1 or later. All requests
are fulfilled from local build output. PDF links use the site's public address.
"""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit, unquote, urljoin
import mimetypes
import os
import re
import pymupdf as pdf
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / 'dist'
parser = ArgumentParser()
parser.add_argument('--out', type=Path, default=ROOT / '.workshop/delivery')
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
home = (BUILD / 'index.html').read_text(encoding='utf-8')
origin = re.search(r'<link rel="canonical" href="(https://[^"]+/)"', home).group(1)
host = urlsplit(origin).netloc
mimetypes.add_type('font/woff2', '.woff2')
mimetypes.add_type('image/webp', '.webp')
mimetypes.add_type('text/javascript', '.js')
problems = []


def local_file(url):
    part = unquote(urlsplit(url).path.lstrip('/'))
    path = (BUILD / part).resolve()
    if not path.is_relative_to(BUILD):
        raise ValueError(part)
    return path / 'index.html' if path.is_dir() else path


def offline(route):
    url = route.request.url
    if urlsplit(url).netloc != host:
        problems.append(url)
        return route.abort()
    file = local_file(url)
    if not file.is_file():
        problems.append(url)
        return route.abort()
    route.fulfill(path=file, content_type=mimetypes.guess_type(file)[0] or 'application/octet-stream')


def portfolio(browser, lang):
    zh = lang == 'zh'
    title = '宋梓冬 · 个人作品集' if zh else 'Song Zidong · Portfolio'
    headings = ['个人主页', '研究兴趣与获奖', '技术报告'] if zh else ['Profile', 'Research and awards', 'Technical reports']
    start = urljoin(origin, 'zh/' if zh else '/')
    ctx = browser.new_context(viewport={'width':688, 'height':1010},
                              reduced_motion='reduce', color_scheme='light')
    ctx.route('**/*', offline)
    tab = ctx.new_page()
    tab.emulate_media(media='print')
    doc = pdf.open()
    for endpoint in ['', 'about/', 'publications/']:
        print('Printing', lang, endpoint or 'home', flush=True)
        tab.goto(urljoin(start, endpoint), wait_until='load')
        tab.add_style_tag(content="""
            @media print {
              html body[data-page] { display:flex; flex-direction:column; min-height:263mm; }
              #main-content .biography p { font-size:11.1pt; line-height:1.63; }
              #main-content .directions { padding-block:1mm; }
              #main-content .about-block :is(p,a,time) { font-size:10.1pt; line-height:1.54; }
              #main-content .about-block { padding-top:6mm; }
              #main-content .honor { padding-block:4.7mm; }
              #main-content .about-portrait { padding:2.1mm; }
            }
        """)
        tab.evaluate("() => { for (const i of document.images) i.loading = 'eager'; }")
        tab.wait_for_function("""() => document.fonts.status==='loaded' &&
            [...document.images].every(i=>!i.src || (i.complete && i.naturalWidth>0))""", timeout=12000)
        sheet = tab.pdf(format='A4', print_background=True, prefer_css_page_size=True)
        with pdf.open(stream=sheet, filetype='pdf') as item:
            if len(item) != 1:
                raise ValueError(f'{lang}/{endpoint} no longer fits on one sheet')
            doc.insert_pdf(item)
    ctx.close()
    if problems:
        raise ValueError(problems)
    doc.set_toc([[1, heading, index+1] for index,heading in enumerate(headings)])
    doc.set_metadata({'title':title, 'author':'宋梓冬' if zh else 'Song Zidong', 'subject':'ShanghaiTech University'})
    doc.rewrite_images(dpi_threshold=260, dpi_target=210, quality=93)
    output = args.out / f'portfolio-{lang}.pdf'
    doc.save(output, garbage=4, deflate=True, use_objstms=1)
    doc.close()
    with pdf.open(output) as result:
        assert len(result) == 3 and len(result.get_toc()) == 3
        urls = [link.get('uri','') for sheet in result for link in sheet.get_links()]
        assert len(urls) > 40 and any(u.startswith('mailto:') for u in urls)
        for url in urls:
            assert url.startswith(('https://', 'mailto:')), url
            if urlsplit(url).netloc == host and not local_file(url).is_file():
                raise ValueError(url)
        print(output.name, output.stat().st_size, 'bytes,', len(urls), 'links')


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL', 'chrome'), args=['--disable-webgl'])
    try:
        for lang in ['zh','en']:
            portfolio(browser, lang)
    finally:
        browser.close()
