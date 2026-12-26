/** Keep native fragment links as the primary path on every device. The
 * duplicate preview is visual only. Assistive technology reads the source
 * note directly through aria-describedby, also when scripting is disabled.
 */
export function previewCitations(article: HTMLElement) {
  const note=document.querySelector<HTMLElement>('.margin-note');
  const refs=article.querySelectorAll<HTMLAnchorElement>('sup a[href^="#"]');
  if (!note || !refs.length) return;
  let active:HTMLAnchorElement|undefined;
  let timer=0;
  const hide=()=>{
    clearTimeout(timer);
    note.hidden=true;
    active=undefined;
  };
  const defer=()=>{
    clearTimeout(timer);
    timer=window.setTimeout(hide,180);
  };
  const place=()=>{
    if (!active) return;
    const rect=active.getBoundingClientRect();
    if (rect.bottom<0 || rect.top>innerHeight) {hide();return}
    const left=Math.max(14,Math.min(innerWidth-note.offsetWidth-14,rect.left+rect.width/2-note.offsetWidth*.36));
    const below=innerHeight-rect.bottom;
    const above=rect.top;
    const onTop=above>note.offsetHeight+26 || below<above;
    const top=onTop ? Math.max(12,rect.top-note.offsetHeight-12) : rect.bottom+12;
    note.style.left=left+'px';
    note.style.top=top+'px';
  };
  const show=(link:HTMLAnchorElement)=>{
    const source=document.getElementById(link.hash.slice(1));
    if (!source) return;
    clearTimeout(timer);
    active=link;
    note.textContent=source.textContent?.trim() ?? '';
    note.hidden=false;
    place();
  };
  refs.forEach(link=>{
    link.addEventListener('pointerenter',event=>{
      if (event.pointerType==='touch') return;
      clearTimeout(timer);
      timer=window.setTimeout(()=>show(link),180);
    });
    link.addEventListener('focus',()=>{if(link.matches(':focus-visible')) show(link)});
    link.addEventListener('pointerleave',defer);
    link.addEventListener('blur',hide);
    link.addEventListener('click',hide);
  });
  note.addEventListener('pointerenter',()=>clearTimeout(timer));
  note.addEventListener('pointerleave',defer);
  addEventListener('keydown',event=>{if(event.key==='Escape') hide()});
  addEventListener('scroll',place,{passive:true});
  addEventListener('resize',place);
  addEventListener('pagehide',hide);
}
