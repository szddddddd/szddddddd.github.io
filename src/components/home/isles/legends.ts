import type { Lair, Region } from './chart';
import type { Role } from './folk';

export type Person = Role | 'guide' | 'stylist' | 'merchant' | 'dryad';
export type Words = [string,string];
type Tale = {
  island: Region; angle:number; name:Words; lines:Words[];
};

export const people:Record<Person,Tale> = {
  guide:{
    island:'home', angle:.26, name:['向导','Guide'],
    lines:[
      ['我画的海图上有一块空白。每年冬天，那里会浮出一座小岛。第二天，小岛又游走了。','There’s a blank spot on my chart. Every winter an island turns up there. By morning it’s swum away.'],
      ['去问守灯人。他有一架望远镜，还有一张不太肯给别人看的海图。','Ask the lighthouse keeper. He has a telescope, and a chart he keeps folded in his coat.'],
    ],
  },
  miller:{
    island:'home', angle:.91, name:['磨坊主','Miller'],
    lines:[
      ['海风一转，面包就有了咸味。你要赶船的话，我把热的那一半给你。','When the wind turns, the bread tastes of salt. Taking the boat? Have the warm half.'],
      ['磨坊昨晚自己转了三圈。可我发誓，树上的花瓣一片都没动。','The sails made three turns last night. I swear not a single petal stirred.'],
    ],
  },
  stylist:{
    island:'home', angle:.42, name:['理发师','Stylist'],
    lines:[
      ['弦月峰上飘来一缕蓝丝，剪刀刚碰上去，天就亮了。','A blue thread drifted down from the peak. When I touched it with my scissors, the sun came up.'],
      ['还剩这么一小截。你系在手腕上吧，夜里找得着路。','I saved the last little bit. Tie it round your wrist to find your way in the dark.'],
    ],
  },
  merchant:{
    island:'home', angle:.56, name:['杂货商','Merchant'],
    lines:[
      ['一盒火柴，两枚铜钱。要是肯替我给堡里的铁匠带封信，火柴就送你了。','Two coppers for a box of matches. Free if you take a letter to the smith at the keep.'],
      ['信里就一句话。上回借走的锅，该还了。','It’s a short letter. I’d like my saucepan back.'],
    ],
  },
  dryad:{
    island:'home', angle:.24, name:['树灵','Grove keeper'],
    lines:[
      ['树根从这里一直长到海底。你摸摸，有什么东西正沿着根须敲门呢。','These roots reach the seabed. Put your hand here. Feel that little knock?'],
      ['潮水知道它的名字。以前每到冬天，我都坐在它背上看雪。','The tides know its name. I used to sit on its back each winter and watch the snow.'],
    ],
  },
  keeper:{
    island:'home', angle:.57, name:['守灯人','Lightkeeper'],
    lines:[
      ['你站在这儿，顺着灯光看。那串星星怎么会在水底下？','Stand here. Look along the beam. What’s a string of stars doing under the water?'],
      ['敲响海铃，打开炉锁，再把星盘转好。要是那头鲸还记得回家的路……','Ring the buoys, free the furnace and set the stars. Maybe the whale still knows the way home.'],
    ],
  },
  diver:{
    island:'reef', angle:.51, name:['潜水员','Diver'],
    lines:[
      ['潮背蟹背上有一间小庙。敲响水边的三只浮铃，它就会驮着庙来还愿。','See the little shrine on Tideback’s shell? Ring all three buoys and the crab will bring it ashore.'],
      ['别往壳里探头。上次我这么干，退潮了才把帽子要回来。','Keep your head out of that shell. Last time I had to wait till low tide to get my helmet back.'],
    ],
  },
  smith:{
    island:'keep', angle:.48, name:['铁匠','Blacksmith'],
    lines:[
      ['这座堡的门有个脾气。钥匙插不进去，轻轻碰一下门心的火光，倒是开了。','That gate has a mind of its own. No key fits. Touch the flame at its heart and in you go.'],
      ['谁要是问起那口锅，帮我瞒一瞒。最左边那把炉锁，得用好铁。','If anyone asks about a saucepan, keep quiet. That leftmost lock needed good iron.'],
    ],
  },
  scribe:{
    island:'vault', angle:.72, name:['守卷人','Archivist'],
    lines:[
      ['我在这儿记了四十年的炉温。今早，炉子头一次问我冷不冷。','I’ve logged the furnace temperature for forty years. This morning it asked me if I was cold.'],
      ['把台阶前的三块火印按下去吧。它的手早该松一松了。','Press the three seals at the foot of the stairs. It’s been a long time since the giant stretched its arms.'],
    ],
  },
  sage:{
    island:'moon', angle:-.22, name:['观星师','Stargazer'],
    lines:[
      ['看见桥那边的星盘了吗？一圈对准山，一圈对准海，最后一圈留给月亮。','See the rings across the bridge? One for the mountain, one for the sea, and the last for the moon.'],
      ['织月蛾每拍一下翅膀，海里就多一颗星。数到一百，记得许愿。','Each beat of the moth’s wings drops a star in the sea. Make a wish when you reach a hundred.'],
    ],
  },
};
export const locals=Object.keys(people) as Person[];

type Legend={ title:Words; action:Words; answer:Words; notes:Words[] };
export const legends:Record<Lair,Legend>={
  reef:{
    title:['潮背蟹','Tideback'], action:['敲海铃','Ring a buoy'],
    answer:['小庙的檐铃响了，海底传来一声长长的回音。','A bell rings under the shrine’s eaves. Far below, something answers.'],
    notes:[['朱红铃','Vermilion bell'],['青瓷铃','Jade bell'],['琥珀铃','Amber bell']],
  },
  vault:{
    title:['炉心巨像','The Furnace Giant'], action:['解炉锁','Break a seal'],
    answer:['炉门打开了。巨像摊开双手，一点余火落进海里。','The furnace opens. An ember slips through the giant’s fingers into the sea.'],
    notes:[['左锁','Left seal'],['心锁','Heart seal'],['右锁','Right seal']],
  },
  moon:{
    title:['织月蛾','Moonweaver'], action:['转星盘','Turn a ring'],
    answer:['三重星环归位。两条银线从山顶一直垂到海面。','The stars align. Two silver threads reach from the peak to the water.'],
    notes:[['山环','Mountain ring'],['海环','Ocean ring'],['月环','Moon ring']],
  },
};
