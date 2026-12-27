import type { Person } from './legends';

// Pocket-sized woodcuts for the chart and logbook. Run-length paths keep
// crisp edges even on a display with a fractional pixel ratio.
const ink: Record<string,string>={
  k:'#242333',b:'#663836',r:'#d0452d',o:'#fa802e',y:'#ffca53',
  w:'#fff4d1',p:'#e05c83',v:'#98579b',u:'#5a4993',n:'#214366',
  a:'#3e829c',c:'#58dace',t:'#1d846f',g:'#72a740',l:'#cee076',
  s:'#f3ad7f',d:'#becad0',j:'#733e28',m:'#a66438',f:'#885349',
};
const blocks={
  chart:[
    '..........k...', '....kkk..kyk..', '.kkkywwkkyyk..',
    '.kywywwywwyk..', '.kwywrrwwyyk..', '.kwywbyywygk..',
    '.kwgrwkwgtgk..', '.klgbwywglwk..', '.kwywyyywyyk..',
    '.knwwwccacck..', '.kakkkaanack..', '..k...kkkkk...',
  ],
  home:[
    '.....nb....n..', '....nwwb..nwn.', '...nwwnb.nwwn.',
    '....nnwbwnwn..', '......kykkn...', '.....brobr....',
    '...nwnwwbnwn..', '..nwwnwbsbnwn.', '.nwwnwwwnbnwn.',
    '..nnjwbwnbbn..', '...glmbwmggg..', '..ntggggttnn..',
  ],
  reef:[
    '..............', '...b..........', '..brb...bb....',
    '..bob..brpb...', 'b.brb..boob.b.', 'brbrpb.brbbbrb',
    'boorrrbbrbroob', '.bbborrbrorbb.', '....brprrbb...',
    '..bbborrb.....', '.bppprrrbggtb.', '..knccaaaann..',
  ],
  keep:[
    '....k.........', '...krk.....k..', '..krork...krk.',
    '.krrbrbk.krork', '.kuuuubk.krrbk', '..kvnyk..kvnk.',
    '.kukkukukkvuk.', '.kvvvvvuuuuuk.', '.kvykbbbkvyuk.',
    '.kvukkrkkvuuk.', '.kvukkykkvuuk.', 'kkkkkmrmkkkkkk',
  ],
  moon:[
    '....kkkkk.....', '...kyyyk....n.', '..kywwk....nyn',
    '.kywwk......n.', '.kywwk..n.....', '.kywwk.nyn....',
    '.kyywwk.n...k.', '..kyywwkkkkwk.', '..nkyyyyyyyk..',
    '.nwdkkkkkkkdn.', 'nccaduunwdcaan', 'nnnunnnanuunnn',
  ],
  book:[
    '....kkkkkkk...', '...kmmmmmbyk..', '..kwwwwwdywk..',
    '.kmmmmmmmybbk.', '.kbrbbbbbybbk.', '.kbrmbybbybbk.',
    '.kbrmywybybbk.', '.kbrmbybbybbk.', '.kbrmmmbbybbk.',
    '.kbrmmmmmybk..', '.kbbbbbbbbk...', '..kkkkkkkk....',
  ],
  star:[
    '......kk......', '......kk......', '.....kyyk.....',
    '.....kyyk.....', '....kwwyyk....', '..kkwwwwyykk..',
    'kkyywwwwyyyykk', '..kkyyyyyokk..', '....kyyyok....',
    '.....kyok.....', '.....kook.....', '......kk......',
  ],
  rays:[
    'n............n','nn...knnk...nn','nan.knccnk.nan',
    '.nanknnnnknan.','.ncnnatcanncn.','..nananannnn..',
    '...nnannann...','.....knnk.....','......nk......',
    '......nk......','.....nk.......','.....c........',
  ],
  whale:[
    '..............', '.......c...c..', '......c..c....',
    'n...n...n...k.', 'ancn..knnnnnnk', '.nn..kncannnnk',
    '..nknnunnywnnk', '..nnnnuunnnnnk', '...nnaawwddwn.',
    '....nnaawdnn..', '......nnn.....', '..............',
  ],
  speech:[
    '..kkkkkkkkkk..', '.kwwwwwwwwwwk.', 'kwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwk','kwwkwwkwwkwwwk','kwwkwwkwwkwwwk',
    'kwwwwwwwwwwwwk','kwwwwwwwwwwwwk','.kwwwwwwwwwwk.',
    '..kkkwwkkkkk..','....kwk.......','....kk........',
  ],
};

function stamp(rows:string[],palette=ink) {
  const path:Record<string,string>={};
  rows.forEach((row,y)=>{
    for(let i=0;i<row.length;){
      const code=row[i], x=i++;
      while(row[i]===code)i++;
      if(code!=='.')path[code]=(path[code]||'')+`M${x} ${y}h${i-x}v1H${x}Z`;
    }
  });
  const paths=Object.entries(path).map(([key,d])=>`<path fill="${palette[key]}" d="${d}"/>`).join('');
  return `<svg class="ink-stamp" viewBox="0 0 ${rows[0].length} ${rows.length}" width="${rows[0].length*2}" height="${rows.length*2}" shape-rendering="crispEdges" aria-hidden="true">${paths}</svg>`;
}
const stamps:Partial<Record<keyof typeof blocks,string>>={};
export function glyph(id:keyof typeof blocks) { return stamps[id]??=stamp(blocks[id]); }

const faces:Record<Person,[string,string,string,string,string]> = {
  guide:   ['#734028','#76a756','....kkkkk...','..kkhhhhhkk.','.khhmmhhhhk.'],
  stylist: ['#d84b7e','#bf6c97','...kkkk.kk..','..khhhhkphk.','.khhppphhhhk'],
  dryad:   ['#6ea348','#acdc69','..k..kk.k...','.kgkklykgk..','.khglhhhlhk.'],
  miller:  ['#995330','#eba839','....kkkk....','...kyyyyk...','..krrrrrrk..'],
  keeper:  ['#d6d3bd','#c73724','...kkkkkk...','..kyyyoyyk..','..kyyyyook..'],
  merchant:['#c0bfb0','#86563c','....kkkk....','..kksssskk..','.khhsssshhk.'],
  smith:   ['#322337','#8a4c45','...kkkkk....','..khhhkhkk..','.khhhhhhkhk.'],
  diver:   ['#be6829','#287677','...kkkkkk...','..kmyyyyomk.','.kmyoyyyoomk'],
  sage:    ['#cecbe7','#525da4','......kyk...','.....kuk....','....kuuuuk..'],
  scribe:  ['#693934','#30978a','....kykk....','...kyyllk...','..kttttthk..'],
};
export function portrait(id:Person) {
  const [h,i,...top]=faces[id];
  const face=[
    '.khhhhhsshhk','.khhssssshhk','.khsssssshhk','.khsksskskhk',
    '..kskssksk..','..kpsssspk..','...kssssk...','..kikkkkik..','.kiiiyyiik..',
  ];
  if(id==='sage')face.splice(0,2,'...kuuuukk..','.knnnnnnnnk.');
  if(id==='miller')face[0]='kyyyyyyyyyyk';
  if(id==='scribe')face[3]='.khtcbbcthk.';
  if(id==='keeper')face[0]='.kooyyyyyyk.';
  if(id==='keeper'||id==='merchant')face.splice(5,3,'..khwsswhk..','..khwwwwhk..','..kikwhkik..');
  if(id==='merchant')face[0]='.khsssssshk.';
  if(id==='smith')face.splice(0,2,'.kbyymmyybk.','.kboobboobk.');
  if(id==='diver')face.splice(0,8,'.koyyyyyyok.','kmoycannoymk','kmoyannnoymk','kmoynannoymk','kmoynnnnoymk','.koyyyyyyok.','.kmmoooommk.','..kikkkkik..');
  return stamp([...top,...face],{...ink,h,i,...(id==='smith'?{s:'#b9784c'}:{})});
}
