/* ════════════════════════════════════════════════════════════
   KS 앱스토어 — 제주 지도
   앱 목록만 넣으면(JejuMap.setApps) 지역·동네·집·배·장면이 저절로 정해집니다.
   새 앱 때문에 이 파일이나 그림을 고칠 일은 없습니다. 화면 글자와 자료는 index.html 이, 그림과 움직임은 여기가 맡습니다.
   · 전용 장면이 있는 앱: 아래 SCN (index.html 의 SCENES 가 이름을 보고 고름)
   · 그 밖의 모든 앱: 그 지역 하늘에 앱 아이콘을 그린 방패연(제주시는 테우 돛)이 뜨고, 줄에 '할 수 있는 일'이 매달림
   ════════════════════════════════════════════════════════════ */
window.JejuMap=(()=>{
'use strict';
const SRC=document.currentScript.src,BASE=SRC.replace(/map\.js.*$/,''),VER=(SRC.match(/\?.*$/)||[''])[0];
const TH=2300,iv=v=>v*1536/TH;                         // 첫 화면 그림은 아래로 길다: 원래 그림 높이 비율을 바꿔 준다
const TAU=Math.PI*2,TR=.82;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const out3=t=>1-Math.pow(1-clamp(t),3),io=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},back=t=>{t=clamp(t)-1;return 1+2.4*t*t*t+1.4*t*t};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0');

/* ───────── 1. 지역 그림과 자리 ─────────
   spot=제주 지도에서 들어갈 곳, label=이름 자리, pins=앱 자리(지역이 셋일 때 / 넷·다섯일 때),
   lots=지역 그림 속 동네 자리(앱 1~2개일 때 / 3개일 때): town=집, sign=표지판, who=주인공. sky=새 앱 장면 */
const GEO={
 '나들이':{k:7,tex:'r_west',spot:[.22,iv(.385)],label:[.150,iv(.222)],tie:[.235,.300],pins:[[[.150,.345],[.335,.410],[.170,.465]],[[.150,.345],[.335,.410]]],
  lots:[[{town:[.37,.205],sign:[.40,.285],who:[.74,.150]},{town:[.64,.505],sign:[.56,.600],who:[.68,.395]}],[{town:[.34,.178],sign:[.38,.252],who:[.76,.140]},{town:[.68,.350],sign:[.62,.425],who:[.28,.330]},{town:[.68,.530],sign:[.57,.605],who:[.27,.500]}]],sky:'k_west',hz:.66,bg:'#1d1a24'},
 '일':{k:10,tex:'r_north',spot:[.50,iv(.29)],label:[.455,iv(.190)],tie:[.487,.268],pins:[[],[[.405,.290],[.565,.284]]],
  lots:[[{town:[.46,.225],sign:[.44,.302],who:[.80,.160]},{town:[.62,.525],sign:[.55,.605],who:[.26,.450]}],[{town:[.42,.208],sign:[.42,.282],who:[.78,.150]},{town:[.74,.375],sign:[.64,.450],who:[.30,.350]},{town:[.62,.540],sign:[.53,.615],who:[.22,.510]}]],sky:'k_north',hz:.61,bg:'#0f2d33',raft:1},
 '살림':{k:8,tex:'r_east',spot:[.74,iv(.322)],label:[.705,iv(.190)],tie:[.705,.283],pins:[[[.775,.325],[.625,.405],[.760,.460]],[[.775,.325],[.625,.405]]],
  lots:[[{town:[.40,.222],sign:[.46,.300],who:[.68,.205]},{town:[.40,.515],sign:[.44,.612],who:[.68,.500]}],[{town:[.36,.208],sign:[.42,.280],who:[.72,.190]},{town:[.70,.365],sign:[.62,.440],who:[.27,.350]},{town:[.40,.532],sign:[.44,.610],who:[.72,.505]}]],sky:'k_east',hz:.66,bg:'#12291c'},
 '모임':{k:11,tex:'r_seong',spot:[.88,iv(.367)],label:[.905,iv(.232)],tie:[.893,.318],pins:[[],[[.885,.432],[.745,.515]]],
  lots:[[{town:[.50,.282],sign:[.45,.358],who:[.80,.215]},{town:[.34,.490],sign:[.38,.575],who:[.76,.455]}],[{town:[.44,.270],sign:[.42,.342],who:[.80,.210]},{town:[.27,.415],sign:[.35,.485],who:[.76,.400]},{town:[.54,.545],sign:[.50,.618],who:[.84,.520]}]],sky:'k_seong',hz:.62,bg:'#24310f'},
 '쉼':{k:9,tex:'r_south',spot:[.50,iv(.56)],label:[.50,iv(.692)],tie:[.500,.632],pins:[[[.300,.560],[.700,.560],[.500,.530]],[[.350,.588],[.575,.575]]],
  lots:[[{town:[.30,.158],sign:[.38,.330],who:[.545,.118]},{town:[.80,.525],sign:[.58,.625],who:[.53,.480]}],[{town:[.28,.152],sign:[.36,.285],who:[.56,.118]},{town:[.24,.400],sign:[.34,.470],who:[.62,.345]},{town:[.82,.532],sign:[.60,.622],who:[.53,.495]}]],sky:'k_south',hz:.55,bg:'#1b2a18'}
};
/* 전용 장면: k=그림자 프로그램 번호, lot=원래 자리, who=주인공 크기, to=장면에서 주인공 자리 */
const SCN={
 hill:{k:1,tex:'s_hill',bg:'#3a2710',lot:0,size:.125,to:[.5,.265,.285],spr:['balloon','balloonBody'],t0:0},
 road:{k:2,tex:'s_road',bg:'#16241a',lot:1,size:.062,to:[-.34,.528,.158],spr:['bus'],t0:3},
 cave:{k:3,tex:'s_cave',bg:'#17121c',lot:0,size:.088,to:[.5,.562,.205],spr:['pori','coin'],t0:6.8},
 deep:{k:4,tex:'s_deep',bg:'#160b1e',lot:1,size:.092,to:[.5,.415,.235],spr:['shield'],t0:6.6},
 columns:{k:5,tex:'s_columns',bg:'#14102e',lot:0,size:.090,to:[.36,.30,.120],spr:['note'],t0:3.6},
 pool:{k:6,tex:'s_pool',bg:'#0b231e',lot:1,size:.075,to:[.5,.17,.125],spr:['drop'],t0:4}
};
const SPR={balloon:['#ffe9d2',.45,'#8d5a9c'],balloonBody:['#ffe9d2',.45,'#8d5a9c'],bus:['#fff0d8',.45,'#7a3a1c'],pori:['#f3e6ff',.25,'#5a3f7c'],note:['#ffe6d0',.40,'#8a5a8c'],shield:['#e6dbff',.22,'#5a3f7c'],drop:['#ffffff',0,'#1a1026']};
const KEY={hill:'balloon',road:'bus',cave:'pori',deep:'shield',columns:'note',pool:'drop'};

/* ───────── 2. 상태: 제주 전체(0) → 지역(1) → 동네(2) ───────── */
let H$={},root,stage,$,infos=[],zinfos=[],zones=[],mks=[],signs=[],marks=[],news,rBus,rIn,rOut;
let APPS=[null],PAGES=[null],N=0,Z=0,IX={},SIG='',QUICK='',NEWS='';
let clock=[],rclock=[],built={},poke=[],hclock=0;
const IMG={};
const S={a:0,b:1,f:0,pos:1,reg:1,tour:still?0:.55,glow:0};           // a=바깥 화면, b=안쪽 화면, f=들어간 정도
const lvl=()=>S.f<.02?S.a:S.f>.98?S.b:-1;
let MW=0,W=0,H=0,D=1,u=1,vis=1,HV=1,HC=.5,helloB=0,zTop=0,now=0,last=0,drops=[],ring=-9,arr=null,run=false,frozen=false,booted=false,wide=(innerWidth<900?innerWidth:innerWidth-440)>innerHeight*.6+2,dense=false,B=0,tint='',tintAt=0;
const poke_=i=>poke[i]??-9;

/* ───────── 3. 그림 부르기: 첫 화면 것만 먼저, 나머지는 필요할 때 ───────── */
const TEX={};let gl=null,g2=null,U={},blank=null;
const bmp=async n=>{const u=`${BASE}art/${n}.webp${VER}`,e=window.EARLY?.[n];try{if(e){delete window.EARLY[n];return await createImageBitmap(await e)}const r=await fetch(u);if(!r.ok)throw 0;return await createImageBitmap(await r.blob())}catch{const i=new Image();i.src=u;await i.decode();return i}};
const fill=(q,b)=>{if(gl){const o=q.t;q.t=upload(b);o&&gl.deleteTexture(o);b.close&&b.close()}else q.b=b;q.ok=1};
/* 넓은 화면(PC)에서는 옆으로 넓게 그린 그림(이름 끝이 _w)을 쓴다. r=가운데 그림이 차지하는 폭, e=양옆을 가리는 구름(넓은 그림이 오면 걷힌다). 만장굴은 거울처럼 이어도 자연스러워 따로 없다 */
const tex=n=>{const q=TEX[n]=TEX[n]||{e:1},w=wide&&n!='s_cave';if(w&&!q.w){q.w=1;q.p=null}return q.p=q.p||(w?bmp(n+'_w').then(b=>{q.r=n=='j_home'?1024/2368:864/2112;fill(q,b)}).catch(()=>q.ok||bmp(n).then(b=>fill(q,b))):bmp(n).then(b=>fill(q,b))).catch(()=>{q.p=null})};
const SP={},keep=(n,b)=>{if(n=='coin'){IMG.coin=b;makeCoin()}else IMG[n]=SPR[n]?light(b,...SPR[n]):b;if(n=='kite'||n=='raft')APPS.forEach(a=>a&&!a.sc&&paintObj(a))};
const sprite=n=>SP[n]=SP[n]||bmp(n).then(b=>keep(n,b)).catch(()=>{delete SP[n]});
/* 첫 화면은 가벼운 그림(이름 끝이 _s, 모두 합쳐 120KB)으로 먼저 열고, 큰 그림은 앱이 보인 뒤에 바꿔 끼운다 */
const LITE=['house1','house2','house3','ferry','bus'],lite=()=>Promise.all([wide?tex('j_home'):bmp('j_home_s').then(b=>{const q=TEX.j_home=TEX.j_home||{e:1};q.ok||fill(q,b)}).catch(()=>tex('j_home')),...LITE.map(n=>bmp(n+'_s').then(b=>{IMG[n]||keep(n,b)}).catch(()=>sprite(n)))]);
const wantFor=i=>{const a=APPS[i];if(!a)return Promise.resolve();return Promise.all([tex(a.tex),...(a.sc?a.sc.spr:a.raft?['raft','float']:['kite']).map(sprite)])};
let ahead=0;const preload=async()=>{const id=++ahead;if(navigator.connection?.saveData)return;for(const p of PAGES.slice(1)){await tex(p.tex);if(id!=ahead)return}for(let i=1;i<=N;i++){await wantFor(i);if(id!=ahead)return}};

/* ───────── 4. 살아 있는 그림(WebGL) ───────── */
const SEAM=[-9,80,114,152,228,262,306,341,365,440,478,509,545,609,635,676,724,775,799,835,868,912,9999].map(x=>x<0?-1:x>2000?2:(x-80)/864),CN=SEAM.length-1,lift=new Float32Array(CN),colKick=new Float64Array(CN).fill(-9);
const FS=`precision highp float;
uniform sampler2D A,B;uniform vec2 full,res,va,vb;uniform vec4 ga,gb;uniform float t,m,mode,ka,kb,tr,cl,beat,bl;uniform vec2 ra,rb;uniform vec3 ca,cb;uniform vec4 dr[4];uniform vec3 so;uniform float sm[${CN+1}];uniform float hp[${CN}];
const vec3 CR=vec3(1.,.957,.886);
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.29+n(p*4.3+7.)*.16;}
vec2 mir(vec2 u){u=abs(u);return 1.-abs(1.-u);}
float R,E;
vec3 T(sampler2D s,vec2 u){return texture2D(s,mir(vec2((u.x-.5)*R+.5,u.y))).rgb;}
vec3 drift(sampler2D s,vec2 u,vec2 d,float sp){float a=fract(t*sp),b=fract(t*sp+.5);return mix(T(s,u-d*(a-.5)),T(s,u-d*(b-.5)),abs(1.-2.*a));}
float shaft(vec2 u,vec2 o,float sp){vec2 d=u-o;float a=atan(d.x,d.y);return n(vec2(a*16.+t*sp,t*sp*.6))*n(vec2(a*7.-t*sp*.7,3.));}
float sea(vec3 o){return smoothstep(.06,.26,o.b-o.r);}
vec3 land(sampler2D s,vec2 uv,vec2 q,float w,float lo,float hi){            // 하늘에서 본 땅: 바다 반짝임, 구름 그림자, 흐르는 구름
 vec2 r=uv+w*vec2(sin(q.y*90.+t*1.3)+sin(q.y*41.-t*.8+q.x*17.),sin(q.x*70.+t))*vec2(.0013,.0007);
 float cm=(1.-smoothstep(lo-.05,lo+.03,q.y))+smoothstep(hi-.02,hi+.08,q.y);
 vec3 o=drift(s,r,vec2(.030,.003)*cm,.03);
 vec2 e=mat2(.94,.34,-.34,.94)*q;float gl=n(vec2(e.x*34.+t*.35,e.y*150.-t*.5))*n(vec2(q.x*47.-t*.3,q.y*210.+t*.6))*n(q*vec2(9.,14.)+t*.12);o+=w*smoothstep(.27,.60,gl)*vec3(.48,.52,.48)*(1.-cm);
 o*=1.-.17*(1.-cm)*smoothstep(.50,.72,fb(q*vec2(3.2,3.)+vec2(t*.030,-t*.012)));
 float c=smoothstep(.55,.86,fb(q*vec2(2.6,5.)+vec2(-t*.020,9.)))*(smoothstep(lo+.12,lo-.06,q.y)+smoothstep(hi-.13,hi+.06,q.y));return mix(o,CR,c*.75);}
vec3 scene(sampler2D s,float k,vec2 p,vec3 c,vec2 v,vec4 g,vec2 w){R=w.x;E=w.y;
 vec2 uv=c.xy+(p-.5)*v/c.z;vec3 o;
 if(k<.5){                                    // 제주 전체
  vec2 q=vec2(uv.x,uv.y*${(TH/1536).toFixed(4)});o=land(s,uv,q,sea(T(s,uv)),.125,.705);
  vec2 d=(q-vec2(.505,.349))*vec2(13.,34.);o+=exp(-dot(d,d))*vec3(.5,.6,.6)*pow(n(vec2(uv.x*260.,uv.y*900.-t*2.)),4.);
  float cv=fb(p*vec2(2.4,3.6)+vec2(t*.05,cl*1.5));o=mix(o,CR+vec3(0.,.012,.03)*cv,smoothstep(1.02-cl*1.25,1.30-cl*1.25,cv+.30*min(abs(p.x-.5),.5)));
 }else if(k>15.){                             // 새 앱의 하늘: g=(수평선, 좌우 바꿈, 하늘빛, 바다)
  if(g.y>.5)uv.x=1.-uv.x;float sk=1.-smoothstep(g.x-.07,g.x+.01,uv.y),lo=smoothstep(g.x+.02,g.x+.20,uv.y);
  uv.x+=lo*mix((sin(t*1.5+uv.x*11.+uv.y*5.)+.6*sin(t*2.7+uv.x*27.))*.0030,(sin(uv.y*90.+t*1.3)+sin(uv.y*43.-t*.8+uv.x*11.))*.0018,g.w);
  o=drift(s,uv,vec2(.048,-.003)*sk,.03);o*=1.-.12*lo*(1.-g.w)*smoothstep(.45,.7,fb(uv*vec2(3.,7.)+vec2(t*.06,0.)));
  o+=g.w*lo*smoothstep(.30,.70,n(vec2(uv.x*30.,uv.y*240.-t))*n(vec2(uv.x*17.-t*.3,uv.y*170.+t*.7)))*vec3(.42,.42,.36);
  if(g.z>1.5)o=o*vec3(1.03,.95,1.03)+vec3(.02,.0,.025)*sk;else if(g.z>.5)o=o*vec3(1.05,.98,.88)+vec3(.03,.015,.0)*sk;
 }else if(k>6.5){                             // 지역
  vec3 b=T(s,uv);float g=smoothstep(.02,.12,b.g-b.b)*step(.12,uv.y);o=land(s,uv+vec2(g*sin(t*1.6+uv.x*34.+uv.y*21.)*.0009,0.),uv,sea(b),.06,.70);
  if(k>7.5&&k<8.5){vec2 d=(uv-vec2(.488,.160))*vec2(14.,26.);o+=exp(-dot(d,d))*vec3(.42,.26,.07)*(.6+.7*n(vec2(t*1.3,1.)));}
 }else if(k<1.5){                             // 새별오름
  float sk=1.-smoothstep(.55,.63,uv.y),gs=smoothstep(.80,.88,uv.y);uv.x+=gs*(sin(t*1.5+uv.x*11.+uv.y*5.)+.6*sin(t*2.7+uv.x*27.))*.0050;o=drift(s,uv,vec2(.050,-.004)*sk,.035);
  o+=exp(-length((uv-vec2(.02,.10))*vec2(1.,.8))*3.6)*vec3(.16,.10,.03)*(.6+.4*sin(t*.7));o*=1.-.13*smoothstep(.62,.68,uv.y)*smoothstep(.45,.7,fb(uv*vec2(3.,7.)+vec2(t*.07,0.)));
 }else if(k<2.5){                             // 애월 돌담길
  float sky=1.-smoothstep(.17,.235,uv.y),gs=smoothstep(.615,.66,uv.y)*(1.-smoothstep(.80,.93,uv.y));
  uv.x+=gs*(sin(t*1.5+uv.x*11.+uv.y*5.)+.6*sin(t*2.7+uv.x*27.))*.0036;
  float tr2=smoothstep(.32,.35,uv.y)*(1.-smoothstep(.44,.47,uv.y));uv+=tr2*vec2(sin(t*1.2+uv.x*22.),cos(t*1.4+uv.x*30.))*.0011;
  o=drift(s,uv,vec2(.05,0.)*sky,.03);
 }else if(k<3.5){                             // 만장굴: 등불
  o=T(s,uv);vec2 a=(uv-vec2(.10,.565))*vec2(3.4,6.5),b=(uv-vec2(.90,.565))*vec2(3.4,6.5),g=(uv-vec2(.50,.635))*vec2(2.2,8.);float f1=.55+.6*n(vec2(t*2.3,1.)),f2=.55+.6*n(vec2(t*2.0,7.));
  o+=(exp(-dot(a,a))*f1+exp(-dot(b,b))*f2)*vec3(.34,.23,.08);o+=exp(-dot(g,g))*vec3(.40,.29,.13)*(.42+beat*.9);
 }else if(k<4.5){                             // 하도 바다 밑
  float co=(smoothstep(.62,.70,uv.x)+1.-smoothstep(.26,.36,uv.x))*smoothstep(.2,.3,uv.y)*(1.-smoothstep(.62,.7,uv.y));uv.x+=co*sin(t*1.1+uv.y*16.+uv.x*8.)*.0022;
  o=T(s,uv);o+=shaft(uv,vec2(.12,-.12),.2)*(1.-smoothstep(.3,.55,uv.y))*vec3(.34,.20,.38)*.7;
  vec2 d=(p-so.xy)*vec2(res.x/res.y,2.6);float r=length(d),f=so.z;if(f>0.){float fl=smoothstep(.40,.47,uv.y),e=exp(-f*1.5);
   float rg=exp(-pow((r-f)*26.,2.)),tail=smoothstep(f-.42,f,r)*step(r,f);o+=(rg*.95+tail*.32)*e*vec3(.10,.95,.66)*(.35+.65*fl)*(.6+.6*dot(o,vec3(.6)));}
 }else if(k<5.5){                             // 대포 주상절리: 돌기둥이 박자만큼 솟는다
  float a=0.,e=1.,al=0.;for(int i=0;i<${CN};i++){if(uv.x>=sm[i]&&uv.x<sm[i+1]){a=hp[i];e=min(uv.x-sm[i],sm[i+1]-uv.x);}}
  float y0=.392,yb=.560,tp=y0-a,w=smoothstep(.575,.60,uv.y);vec2 q=uv;float up=step(tp,uv.y)*step(uv.y,yb);
  if(up>.5)q.y=mix(y0,yb,(uv.y-tp)/(yb-tp));
  q.x+=w*(sin(uv.y*90.+t*1.3)+sin(uv.y*43.-t*.8+uv.x*11.))*.0022;
  float sk=(1.-smoothstep(.22,.31,uv.y))*(1.-up);o=drift(s,q,vec2(.045,0.)*sk,.03);
  float ex=up*step(uv.y,y0+.02);o*=1.-ex*.55*(1.-smoothstep(0.,.006,e));o+=up*smoothstep(.02,.0,uv.y-tp)*step(.012,a)*vec3(.20,.12,.05);
  o+=w*(1.-smoothstep(.60,.86,uv.y))*smoothstep(.34,.80,n(vec2(uv.x*15.+uv.y*6.,uv.y*330.-t*1.3))*n(vec2(uv.x*29.-uv.y*8.,uv.y*210.+t*.9)))*n(uv*vec2(7.,16.)+vec2(0.,t*.2))*vec3(.85,.50,.30)*(.8+beat);
 }else{                                       // 쇠소깍
  float w=smoothstep(.20,.31,uv.y)*mix(1.,smoothstep(.0,.2,min(uv.x,1.-uv.x)),1.-smoothstep(.30,.36,uv.y)),li=0.;uv.x+=w*(sin(uv.y*120.+t*.9)+sin(uv.y*47.-t*.55))*.0012*(1.+uv.y);
  for(int i=0;i<4;i++){vec4 q=dr[i];if(q.w<=0.)continue;vec2 d=(p-q.xy)*vec2(res.x/res.y,2.25);float r=length(d),f=q.z*.17,e=exp(-q.z*.55)*q.w;
   float wv=sin((r-f)*78.)*exp(-pow((r-f)*7.5,2.))*e+.55*sin((r-f*.55)*96.)*exp(-pow((r-f*.55)*11.,2.))*e;uv+=normalize(d+1e-4)*wv*.014*w;li+=wv;}
  o=T(s,uv);o+=li*vec3(.17,.22,.19)*w;float lf=1.-smoothstep(.05,.22,uv.y);o+=lf*shaft(uv,vec2(.2,-.1),.2)*vec3(.35,.32,.12);
 }
 float ex=abs(c.x+(p.x-.5)*v.x/c.z-.5)-.5;if(E>.001&&ex>-.26){float cl2=fb(p*vec2(2.2,3.4)+vec2(t*.03,k));float hm=k<.5?1.:0.;o=mix(o,CR+vec3(0.,.010,.026)*cl2,E*smoothstep(-.02-.09*hm,.16-.11*hm,ex+(cl2-.5)*(.18+.02*hm)));}   // 넓은 화면: 넓은 그림이 오기 전까지만 양옆을 구름으로 가린다
 return o;}
void main(){vec2 p=gl_FragCoord.xy/full;p.y=(1.-p.y)*bl;p.x=.5+(p.x-.5)*(full.x/full.y)*bl*(res.y/res.x);vec3 o;
 if(m<=.001)o=scene(A,ka,p,ca,va,ga,ra);
 else if(mode<.5){float e=1.09-m*1.18+(fb(vec2(p.x*4.,p.y*3.+m*2.))-.5)*.30;float b=smoothstep(-.09,.09,p.y-e);
   vec3 x=b<1.?scene(A,ka,p+vec2(0.,m*tr),ca,va,ga,ra):vec3(0.),y=b>0.?scene(B,kb,p+vec2(0.,(m-1.)*tr),cb,vb,gb,rb):vec3(0.);o=mix(x,y,b);}
 else if(mode<1.5){float r=length((p-.5)*vec2(res.x/res.y,1.)),f=fb(p*vec2(3.,5.)+vec2(t*.05,m));float b=smoothstep(0.,.34,m*1.8-.45-r*.55-f*.45);
   vec3 x=b<1.?scene(A,ka,p,ca,va,ga,ra):vec3(0.),y=b>0.?scene(B,kb,p,cb,vb,gb,rb):vec3(0.);o=mix(x,y,b);float w=smoothstep(.0,.45,m)*smoothstep(1.,.55,m);o=mix(o,CR,clamp(4.*b*(1.-b)*.9*w+w*.35*smoothstep(.45,.75,f),0.,1.));}
 else{float e=1.14-m*1.28+(fb(vec2(p.x*3.+m*2.,p.y*4.))-.5)*.36;float b=smoothstep(-.12,.12,p.x-e);
   vec3 x=b<1.?scene(A,ka,p+vec2(m*tr,0.),ca,va,ga,ra):vec3(0.),y=b>0.?scene(B,kb,p+vec2((m-1.)*tr,0.),cb,vb,gb,rb):vec3(0.);o=mix(mix(x,y,b),CR,4.*b*(1.-b)*.8);}
 gl_FragColor=vec4(o,1.);}`;
const upload=b=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,b);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const initGL=()=>{const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||'shader');return s};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const k of['A','B','full','res','va','vb','t','m','mode','ka','kb','ga','gb','tr','cl','bl','ra','rb','ca','cb','dr','so','beat','sm','hp'])U[k]=gl.getUniformLocation(P,k);gl.uniform1i(U.B,1);gl.uniform1fv(U.sm,new Float32Array(SEAM));gl.uniform1f(U.tr,TR);
 blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([252,240,222]))};
const startGL=()=>{const c=$('#gl');try{gl=c.getContext('webgl',{antialias:false,powerPreference:'low-power'});if(gl)initGL()}catch(e){console.warn('움직이는 그림을 못 켜서 멈춘 그림으로 보여 줍니다',e);const n=c.cloneNode();c.replaceWith(n);gl=null}
 if(!gl){g2=$('#gl').getContext('2d');return}
 /* 휴대폰이 그림 기억을 비우면(다른 앱에 다녀온 뒤 등) 다시 불러온다 */
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();for(const k in TEX)delete TEX[k]});c.addEventListener('webglcontextrestored',()=>{initGL();size();tex('j_home');tex(curTex());preload()})};
const curTex=()=>S.b==2&&S.f>0?APPS[clamp(Math.round(S.pos),1,N)]?.tex||'j_home':PAGES[clamp(Math.round(S.reg),1,Z)]?.tex||'j_home';

/* ───────── 5. 움직이는 인포그래픽(2D) ───────── */
let cx,coinTok=null,song=null;
const sp=(im,x,y,h,r=0,sx=1,sy=1,al=1)=>{if(!im||al<=0)return;const w=h*im.width/im.height;cx.save();cx.globalAlpha*=al;cx.translate(x,y);cx.rotate(r);cx.scale(sx,sy);cx.drawImage(im,-w/2,-h/2,w,h);cx.restore()};
const oval=(x,y,rx,ry,c)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);cx.fill()};
const soft=(x,y,rx,ry,c)=>{cx.save();cx.translate(x,y);cx.scale(rx,ry);const g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,TAU);cx.fill();cx.restore()};
const txt=(s,x,y,px,c,w=700)=>{cx.font=`${w} ${px}px "Pretendard Variable",Pretendard,"Apple SD Gothic Neo",sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle=c;cx.fillText(s,x,y)};
const put=(el,x,y,al,s=1)=>{el.style.visibility=al>.01?'visible':'hidden';el.style.opacity=al;el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`};
const makeCoin=()=>{const c=document.createElement('canvas'),w=240,h=132;c.width=w;c.height=h;const g=c.getContext('2d'),im=IMG.coin;   // 비스듬히 본 두툼한 금화 한 닢
 const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,'#c98a17');e.addColorStop(.3,'#f6d160');e.addColorStop(.62,'#b87410');e.addColorStop(1,'#7c4707');
 g.fillStyle=e;g.beginPath();g.ellipse(w/2,48,w/2-4,42,0,0,Math.PI);g.lineTo(4,78);g.ellipse(w/2,78,w/2-4,42,0,Math.PI,0,true);g.fill();
 g.strokeStyle='#6d3c0566';g.lineWidth=2;for(let i=0;i<44;i++){const a=Math.PI*i/43,x=w/2+Math.cos(a)*(w/2-4),y=48+Math.sin(a)*42;g.beginPath();g.moveTo(x,y+5);g.lineTo(x,y+27);g.stroke()}
 g.drawImage(im,4,6,w-8,84);coinTok=c};
const light=(im,c,k,sh)=>{const q=document.createElement('canvas');q.width=im.width;q.height=im.height;const g=q.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=k;g.fillStyle=c;g.fillRect(0,0,q.width,q.height);g.globalAlpha=1;const e=g.createLinearGradient(q.width*.2,q.height*.1,q.width*.85,q.height);e.addColorStop(.45,sh+'00');e.addColorStop(1,sh+'8c');g.fillStyle=e;g.fillRect(0,0,q.width,q.height);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);return q};
const blink=(t,o=0)=>{const k=(t+o)%4.3;return k<.13?Math.sin(k/.13*Math.PI):0};
const cal=()=>{const d=new Date(),y=d.getFullYear(),m=d.getMonth();return{today:d.getDate(),m:m+1,first:new Date(y,m,1).getDay(),days:new Date(y,m+1,0).getDate()}};
const HOL={'1-1':1,'3-1':1,'5-5':1,'6-6':1,'8-15':1,'10-3':1,'10-9':1,'12-25':1};
const DRAW={
/* 하늘: 이 달의 날짜가 구름에서 떠올라 달력이 되고, 풍선 끈이 오늘에 묶인다 */
hill:(T,o)=>{const c=cal(),rows=Math.ceil((c.first+c.days)/7),gx=W*.118,x0=W*.5-gx*3,gy=Math.min(H*.047,gx*.94),y0=H*.665-gy*(rows-1)+o,R=gx*.36;
 const cell=d=>{const k=d-1+c.first;return[x0+(k%7)*gx,y0+Math.floor(k/7)*gy]},[tx,ty]=cell(c.today);
 const pk=now-poke_(IX.hill),bx=W*.5+Math.sin(now*.6)*W*.022,by=H*.265+o+Math.sin(now*1.05)*H*.008-(pk<1.2?Math.sin(pk*9)*Math.exp(-pk*3)*H*.03:0),bh=H*.285,rot=Math.sin(now*.6+.5)*.055;
 const q=io((T-.85)/.7);const kx=bx+Math.sin(rot)*-bh*.5,ky=by+bh*.5;                        // 끈
 if(q>0||T<0){const ex=mix(kx,tx,q),ey=mix(ky,ty-R*1.05,q),sg=(1-q)*30+10;cx.strokeStyle='#c22a5b';cx.lineWidth=2.4*u;cx.lineCap='round';cx.beginPath();cx.moveTo(kx,ky);cx.bezierCurveTo(kx+Math.sin(now*1.2)*sg*u,mix(ky,ey,.35),ex-Math.sin(now*1.1+1)*sg*u,mix(ky,ey,.7),ex,ey);cx.stroke()}
 for(let d=1;d<=c.days;d++){const[x,y]=cell(d),k=(d-1+c.first),dl=.05+(k%7)*.045+Math.floor(k/7)*.09,q=back((T-dl)/.75);if(T<dl)continue;const off=(1-q)*H*.20,sun=k%7==0||HOL[c.m+'-'+d],is=d==c.today;
  const xx=x+Math.sin(now*1.1+k)*1.1*u,yy=y+off+Math.sin(now*1.3+k*.7)*1.6*u,rr=R*clamp(q,0,1.15);cx.globalAlpha=clamp((T-dl)*4)*(d<c.today?.72:1);
  oval(xx+1.5*u,yy+3*u,rr,rr,'#7a4c8a55');oval(xx,yy,rr,rr,sun?'#ff7d6b':'#fff8ea');txt(d,xx,yy+.5*u,13*u,sun?'#4a0f1c':'#4b3560',700);cx.globalAlpha=1}
 const z=back((T-1.45)/.5);if(T>1.45){const pr=R*(1+.42*z);oval(tx+2*u,ty+4*u,pr,pr,'#7a1c4a55');oval(tx,ty,pr,pr,'#e0346b');cx.strokeStyle='#ffd3de';cx.lineWidth=2*u;cx.beginPath();cx.arc(tx,ty,pr-2.6*u,0,TAU);cx.stroke();txt(c.today,tx,ty+.5*u,17*u,'#fff',800);
  const w2=(T-1.45)%2.6;if(w2<1.2&&!still){cx.strokeStyle=`rgba(224,52,107,${.6*(1-w2/1.2)})`;cx.lineWidth=2*u;cx.beginPath();cx.arc(tx,ty,pr+w2*18*u,0,TAU);cx.stroke()}}
 sp(IMG.balloonBody,bx,by,bh,rot,1+(pk<1?Math.sin(pk*14)*Math.exp(-pk*4)*.07:0),1)},
/* 길: 길바닥이 곧 시간 눈금. 버스가 온 만큼 분이 준다 */
road:(T,o)=>{if(!IMG.bus)return;const per=11.5,k=T%per,run=7.2,stop=2.3,xs=W*.70,x0=-W*.34,q=k<run?k/run:1,ease=q<1?1-Math.pow(1-q,1.35):1,lv=k>run+stop?Math.pow((k-run-stop)/(per-run-stop),2):0;
 const x=mix(x0,xs,ease)+lv*W*.95,road=H*.607+o,hh=H*.158,left=5*(1-(x-x0)/(xs-x0)),min=Math.max(0,Math.ceil(left-.02));
 for(let i=0;i<=5;i++){const tx=mix(x0,xs,1-i/5)+W*.0,ps=x>tx-6*u,ty=H*.640+o;if(tx<-20)continue;cx.fillStyle=ps?'#ffb52e':'#fff8ea';const w=i?4*u:0;if(i){cx.beginPath();cx.roundRect(tx-w/2,ty-H*.030,w,H*.020,2*u);cx.fill();oval(tx,ty+5*u,7*u,7*u,ps?'#ffb52e':'#fff8ea')}}
 const px=W*.875,py=H*.545+o;cx.fillStyle='#4a3020';cx.beginPath();cx.roundRect(px-2.5*u,py-H*.085,5*u,H*.142,2*u);cx.fill();cx.fillStyle='#fff8ea';cx.beginPath();cx.roundRect(px-25*u,py-H*.125,50*u,44*u,12*u);cx.fill();cx.fillStyle='#1f7a5c';cx.beginPath();cx.roundRect(px-20*u,py-H*.125+5*u,40*u,34*u,8*u);cx.fill();
 {const a=px-11*u,b=py-H*.125+11*u;cx.fillStyle='#fff8ea';cx.beginPath();cx.roundRect(a,b,22*u,16*u,4*u);cx.fill();cx.fillStyle='#1f7a5c';cx.fillRect(a+3*u,b+3*u,7*u,6*u);cx.fillRect(a+12*u,b+3*u,7*u,6*u);oval(a+6*u,b+17*u,3*u,3*u,'#fff8ea');oval(a+16*u,b+17*u,3*u,3*u,'#fff8ea')}
 const mv=(k<run?1-Math.pow(q,6):0)+(lv>0?1:0),bob=Math.sin(now*15)*1.1*u*mv,dip=k>run&&k<run+.7?Math.sin((k-run)*13)*Math.exp(-(k-run)*5)*.035:0,pk=now-poke_(IX.road),hop=pk<.8?Math.abs(Math.sin(pk*7.5))*Math.exp(-pk*3)*22*u:0;
 soft(x,road-2*u,hh*.82,hh*.12,'#3a1c0c99');
 for(let i=0;i<7&&mv>.2;i++){const a=(now*1.5+i/7)%1;soft(x-hh*.62-a*52*u,road-6*u-a*16*u,(5+a*17)*u,(4+a*11)*u,`#f6e2b8${Math.round((1-a)*120).toString(16).padStart(2,'0')}`)}
 busAt(x,road-hh*.5+bob-hop,hh,dip-.012*mv,(x-x0)/(hh*.18));
 const ar=left<.03&&lv<.02,w=ar?'왔어요':left<2.2?'곧 와요':'오고 있어요',al=clamp(T*2)*(lv>0?1-clamp(lv*2.4):1);if(rBus.textContent!=w){rBus.textContent=w;DRAW.busAt=now}
 rBus.style.color='#2b1c38';rBus.style.fontSize=46*u+'px';put(rBus,W*.5,H*.185+o,al*fade(IX.road),1+.09*Math.exp(-(now-(DRAW.busAt||0))*7))},
/* 동굴: 빛줄기에서 금화가 떨어져 쌓이고, 쓴 만큼 옆 더미로 건너간다 */
cave:(T,o)=>{if(!coinTok||!IMG.pori)return;const fl=H*.664+o,cw=W*.165,ch=cw*132/240,st=ch*.200,xl=W*.170,xr=W*.830,per=13,k=T%per,NN=12,OUT=5,px=W*.5,py=fl-H*.102;let land=9;
 soft(px,fl-2*u,W*.2,H*.017,'#0c0814b0');soft(xl,fl+2*u,cw*.75,H*.013,'#0c0814b0');soft(xr,fl+2*u,cw*.75,H*.013,'#0c0814b0');
 const end=clamp((k-per+.6)/.5),fly=[],L=[],Rr=[];
 for(let i=0;i<NN;i++){const s=.15+i*.17,q=(k-s)/.62;if(q>=1){land=Math.min(land,k-s-.62);L.push(i)}else if(q>0)fly.push([mix(xl+W*.05,xl,q),mix(-H*.02+o,fl-ch*.5-i*st,q*q),q*9+i,0])}
 const tk=[];for(let i=0;i<OUT;i++){const s=4.3+i*.42,q=(k-s)/.78;if(q>=0){L.pop();if(q>=1){Rr.push(i);tk.push(k-s-.78)}else{const e=q;fly.push([mix(xl,xr,e),mix(fl-ch*.5-(NN-1-i)*st,fl-ch*.5-i*st,e)-Math.sin(e*Math.PI)*H*.235,e*13,1])}}}
 cx.save();cx.globalAlpha*=1-end;
 L.forEach((_,i)=>cx.drawImage(coinTok,xl-cw/2+Math.sin(i*2.3)*1.6*u,fl-ch-i*st,cw,ch));Rr.forEach((_,i)=>cx.drawImage(coinTok,xr-cw/2+Math.sin(i*3.1)*1.6*u,fl-ch-i*st,cw,ch));cx.restore();
 const jump=fly.some(f=>f[3]),pk=now-poke_(IX.cave),sq=(jump?Math.sin(now*15)*.035:Math.sin(now*2.1)*.012)+(pk<1?Math.sin(pk*16)*Math.exp(-pk*4)*.09:0),hp=jump?Math.abs(Math.sin(now*7.5))*7*u:0;
 sp(IMG.pori,px,py-hp-H*.102*sq,H*.205,Math.sin(now*1.3)*.018,1-sq,1+sq);
 for(const f of fly){const a=Math.cos(f[2]);cx.save();cx.translate(f[0],f[1]);cx.rotate(.25);const w=cw*.94;cx.scale(1,Math.max(.16,Math.abs(a)));cx.drawImage(IMG.coin,-w/2,-w/2,w,w);cx.restore()}
 for(let i=0;i<26;i++){const a=(now*.035+rnd(i))%1,b=mix(.10,.62,a);oval(W*(.12+b*.62+Math.sin(now*.4+i*2)*.02+(rnd(i+50)-.5)*.16),H*(.09+a*.52)+o,(.8+rnd(i+9)*1.5)*u,(.8+rnd(i+9)*1.5)*u,`rgba(255,226,150,${.65*Math.sin(a*Math.PI)})`)}
 S.glow=Math.max(S.glow*.94,land<.08||tk.some(v=>v<.08)?.55:0);const al=fade(IX.cave)*(1-end);
 const say=(el,s)=>{if(el.textContent!=s)el.textContent=s;el.style.color='#fff3cf';el.style.fontSize=26*u+'px'};
 say(rIn,'받은 돈');say(rOut,'쓴 돈');put(rIn,Math.max(W*.21,56*u),fl-H*.350,al*clamp(T*3));put(rOut,Math.min(W*.79,W-52*u),fl-H*.350,al*clamp((k-4.6)*3))},
/* 바다 밑: 방패가 빛 고리를 쏘고, 닿는 것마다 결과가 켜진다 */
deep:(T,o)=>{const sx=W*.5,sy=H*.415+o,per=6.4,k=T%per,f=(k-.5)*.24,pk=now-poke_(IX.deep);ring=k>.5?f:-1;const it=[['링크',.21,.27,1],['문자',.765,.245,1],['앱',.175,.475,1],['전화',.835,.445,0],['사진',.50,.605,1]];
 soft(sx,H*.545+o,W*.2,H*.018,'#08040c99');const ch=Math.max(0,1-Math.abs(k-.45)*4),sc=1+ch*.07+Math.sin(now*1.4)*.008;soft(sx,sy,H*.20,H*.20,`#35f0b0${Math.round((.20+ch*.30)*255).toString(16).padStart(2,'0')}`);
 sp(IMG.shield,sx,sy+Math.sin(now*1.1)*4*u,H*.235*sc,Math.sin(now*.8)*.02,1,1);
 it.forEach((a,i)=>{const x=W*a[1]+Math.sin(now*.7+i*1.9)*5*u,y=H*a[2]+Math.cos(now*.8+i*1.3)*6*u+o,d=Math.hypot((x-sx)/H,(y-sy)/H*2.6)*.80,e=k>per-.5?clamp((per-k)*2):1,on=k>.5?out3((f-d)/.12)*e:0,ap=out3((T-.1-i*.07)*2.2);if(ap<=0)return;const c=a[3]?'#5dffc4':'#ff8a6b',pop=k>.5&&f>d?Math.exp(-(f-d)*14):0;
  cx.save();cx.globalCompositeOperation='screen';soft(x,y,W*(.10+.07*on+.05*pop),W*(.10+.07*on+.05*pop),(on>.05?c:'#cbb6ff')+(on>.05?'8c':'40'));
  for(let j=0;j<16;j++){const q=j/16*TAU+now*(.25+.5*on)+rnd(j+i*9)*1.4*(1-on),R=W*mix(.030+.075*rnd(j*3+i),.058+.006*Math.sin(now*3+j),on)*(1+pop*.5),px=x+Math.cos(q)*R*ap,py=y+Math.sin(q)*R*mix(.7,1,on)*ap,z=(1.5+rnd(j+i*5)*1.7+on*1.1)*u*(.75+.25*Math.sin(now*4+j*2));soft(px,py,z*3.6,z*3.6,(on>.05?c:'#e6dcff')+'99');oval(px,py,z,z,'#fffdf2')}
  soft(x,y,W*.030*on+.1,W*.030*on+.1,'#ffffffee');cx.restore();
  const w=on>.5?a[0]+(a[3]?' 안전':' 주의'):a[0];cx.save();cx.globalAlpha*=ap;cx.font=`750 ${15*u}px "Pretendard Variable",Pretendard,sans-serif`;const ww=cx.measureText(w).width+20*u,ly=y+W*.088;cx.fillStyle=on>.5&&!a[3]?'#ff8a6b':'#fff8ea';cx.beginPath();cx.roundRect(x-ww/2,ly,ww,27*u,13.5*u);cx.fill();txt(w,x,ly+14*u,15*u,'#2b1c38',750);cx.restore()})},
/* 주상절리: 음표가 돌기둥 위를 건너뛰고, 밟힌 기둥이 솟는다 */
columns:(T,o)=>{const st=song!=null?.44:.62,p=Math.max(0,(song!=null?now-song:T-.5)/st),k=Math.floor(p),q=p-k,a=SEQ[k%SEQ.length],b=SEQ[(k+1)%SEQ.length],top=i=>(.392-lift[i])*H+o,mx=i=>((((SEAM[i]+SEAM[i+1])/2)-.5)/vis+.5)*W;
 if(DRAW.k!==k){DRAW.k=k;colKick[a]=now;DRAW.hitAt=now}DRAW.kick=Math.exp(-(now-(DRAW.hitAt||0))*4);const nh=H*.120,x=mix(mx(a),mx(b),io(q)),y=mix(top(a),top(b),q)-Math.sin(q*Math.PI)*H*.085;
 soft(x,y-nh*.45,H*.10,H*.10,'#fff3d966');sp(IMG.note,x+nh*.16,y-nh*.46,nh*(1+DRAW.kick*.05),(q-.5)*.22,1+DRAW.kick*.05,1-DRAW.kick*.06);
 for(let i=0;i<10;i++){const g=k-i,z=now-(DRAW.hitAt||0)+i*st;if(g<0||z>2.4)continue;const c=SEQ[g%SEQ.length],e=z/2.4;cx.strokeStyle=`rgba(255,240,214,${.75*(1-e)})`;cx.lineWidth=2.2*u;cx.beginPath();cx.ellipse(mx(c),H*.605+o,(8+e*46)*u,(2.5+e*13)*u,0,0,TAU);cx.stroke()}},
/* 잔잔한 물: 먹 한 방울이 할 일 하나에 스며들고, 물결이 나머지를 밀어낸다 */
pool:(T,o)=>{const per=10,k=T%per,hx=W*.5,hy=H*.455,hit=2.0,af=k-hit,out=k>per-.5?clamp((per-k)*2):1;const wd=['메일','회의 준비','장보기','전화','정리','예약','빨래','청소'];
 const pill=(x,y,s,w,al,tilt,ink)=>{if(al<=0)return;cx.save();cx.globalAlpha*=al;cx.translate(x,y);cx.rotate(tilt);cx.scale(s,s);cx.font=`700 ${16*u}px "Pretendard Variable",Pretendard,sans-serif`;const ww=cx.measureText(w).width+32*u,h=40*u;
  soft(0,h*.66,ww*.62,9*u,'#3f485266');cx.beginPath();cx.roundRect(-ww/2,-h/2,ww,h,h/2);cx.fillStyle='#fdf8ec';cx.fill();
  txt(w,0,.5*u,16*u,'#463f55',800);
  if(ink>0){cx.save();cx.clip();cx.beginPath();const lv=-h*.62+ink*h*1.24;cx.moveTo(-ww,-h);cx.lineTo(ww,-h);for(let j=0;j<=24;j++){const q=1-j/12;cx.lineTo(q*ww*.52,lv+(Math.exp(-q*q*7)*h*.55*Math.sin(ink*Math.PI))+Math.sin(q*9+now*14)*h*.05*(1-ink))}cx.lineTo(-ww,lv);cx.closePath();cx.fillStyle='#1c1622';cx.fill();cx.clip();txt(w,0,.5*u,16*u,'#fff8ea',800);cx.restore();if(ink>=1)soft(-ww*.22,-h*.22,ww*.26,h*.16,'#ffffff2e')}
  cx.restore()};
 for(let i=0;i<8;i++){const a=i/8*TAU+.25,rr=.23+.11*rnd(i+3),bx=hx+Math.cos(a)*W*(rr+.09),by=hy+Math.sin(a)*H*(rr*.50+.045),dx=bx-hx,dy=(by-hy)*2.2,L=Math.hypot(dx,dy),ar=L/H/.17*.85,ps=af>ar?out3((af-ar)/2.8):0;
  const x=clamp(bx+Math.sin(now*.5+i*2)*4*u,44*u,W-44*u)+dx/L*ps*W*.95,y=by+dy/L*ps*H*.20+Math.sin(now*.9+i)*2.5*u+o,near=mix(.82,1.08,clamp((by/H-.30)/.32)),tl=af>ar&&af<ar+.9?Math.sin((af-ar)*9)*.12*(1-(af-ar)/.9):0;
  pill(x,y,near,wd[i],clamp((k-.1-i*.05)*3)*(1-ps*1.2),tl,0)}
 const ink=clamp(af/.55),g=af>0?back(af/.9):0;pill(hx,hy+o+Math.sin(now*.8)*2.5*u+(af>0?Math.sin(af*11)*Math.exp(-af*3.4)*9*u:0),1+g*.75,'보고서',clamp(k*3)*out,0,ink);
 if(af>.8){cx.save();cx.globalAlpha*=clamp((af-.8)*3)*out;txt('오늘 한 가지',hx,hy+o+58*u,16*u,'#fff8ea',700);cx.restore()}
 if(k<hit){const q=clamp((k-1.3)/(hit-1.3)),y=mix(H*.17,hy-H*.045,q*q)+o+(q?0:Math.sin(now*2)*3*u);sp(IMG.drop,hx,y,H*.125*(k<.5&&T>per?out3(k/.5):1),0,1-q*.10,1+q*.16)}
 if(k>=hit&&!DRAW.hit){DRAW.hit=1;addDrop(hx/W,hy/H,1)}if(k<hit)DRAW.hit=0},
/* 새 앱의 하늘: 앱 아이콘을 그린 방패연(또는 테우 돛)이 바람을 타고, 줄에 매달린 할 일이 하나씩 밝아진다 */
sky:(T,o,i)=>{const a=APPS[i];if(!a.obj)return;const pk=now-poke_(i),tug=pk<1.4?Math.sin(pk*8)*Math.exp(-pk*3.2):0,L=a.slips,n=L.length;let p0,p1,p2;
 if(a.raft){const h=H*.375,q=out3(T/1.3),x=mix(-W*.4,W*.335,q)+Math.sin(now*.42)*5*u,y=H*.432+o+Math.sin(now*.93)*3.2*u-tug*10*u,r=Math.sin(now*.78)*.018+tug*.05,w=h*a.obj.width/a.obj.height;
  for(let j=0;j<3;j++){const e=(now*.22+j/3)%1;cx.strokeStyle=`rgba(255,246,224,${.5*(1-e)*q})`;cx.lineWidth=1.6*u;cx.beginPath();cx.ellipse(x,y+h*.485,w*(.42+e*.34),h*(.022+e*.035),0,0,TAU);cx.stroke()}
  soft(x,y+h*.50,w*.62,h*.045,'#0c2a30aa');sp(a.obj,x,y,h,r);p0=[x+w*.36,y-h*.36];p1=[W*.84,H*.34+o+Math.sin(now*.7)*6*u];p2=[W*.97,H*.625+o]}
 else{const h=H*.235,q=out3(T/1.2),x=W*.40+Math.sin(now*TAU/7.1)*7*u,y=mix(H*.60,H*.232,q)+o+Math.sin(now*TAU/8.3)*13*u-tug*26*u,r=-.13+Math.sin(now*TAU/5.5)*.052+tug*.10;
  const bx=x-Math.sin(r)*h*.5,by=y+Math.cos(r)*h*.5;p0=[bx,by];p1=[W*.40+Math.sin(now*TAU/5.5-.5)*12*u,H*.56+o];p2=[W*.98,H*.655+o];cx.strokeStyle='#fff8eacc';cx.lineWidth=1.3*u;cx.beginPath();cx.moveTo(x+Math.sin(r)*h*.02,y);cx.lineTo(bx+Math.cos(r)*h*.05,by+h*.10);cx.stroke();p0=[bx+Math.cos(r)*h*.05,by+h*.10];sp(a.obj,x,y,h,r)}
 const lit=(T-1.5)/2,F=px=>`750 ${px}px "Pretendard Variable",Pretendard,"Apple SD Gothic Neo",sans-serif`,on=j=>still||lit>=n||Math.floor(lit)==j||(pk<2&&pk>0);
 if(a.raft){const im=IMG.float,box=infos[i-1],end=Math.min(H*.722,box?box.offsetTop+26*u:H),gap=Math.min(H*.043,37*u),Xr=[.60,.085,.47],Z2=[46,52,58],pts=[[W*.575,H*.622+o]];if(!im)return;
  L.forEach((w,j)=>{const h=Z2[j]*u,iw=h*im.width/im.height;cx.font=F((17+j*.7)*u);const tw=cx.measureText(w).width,x=clamp(W*Xr[j]+iw/2,14*u+iw/2,W-tw-iw/2-24*u);pts.push([x+Math.sin(now*.5+j*2)*2.5*u,end-(n-1-j)*gap+o+Math.sin(now*1.25+j*1.9)*2.6*u,h,iw,w,tw,out3((T-.7-j*.16)*2.2),j])});
  /* 부표를 잇는 밧줄: 물에 잠겼다 떠오르는 옅은 선 */
  cx.save();cx.globalAlpha*=clamp((T-.6)*1.6)*.6;cx.strokeStyle='#e9d3a6';cx.lineWidth=1.8*u;cx.setLineDash([11*u,6*u]);cx.beginPath();cx.moveTo(...pts[0]);for(let j=1;j<pts.length;j++){const A=pts[j-1],B=pts[j],s=B[0]>A[0]?1:-1;cx.bezierCurveTo(A[0]+s*30*u,A[1]+20*u,B[0]-s*46*u,B[1]-6*u,B[0],B[1]+4*u)}cx.stroke();cx.restore();
  for(const[x,y0,h,iw,w,tw,ap,j]of pts.slice(1)){if(ap<=0)continue;a.lit[j]+=((on(j)?1:0)-a.lit[j])*.14;const v=a.lit[j],y=y0+(1-ap)*26*u,wl=y+h*.20,r=Math.sin(now*1.1+j)*.11,tx=x+iw/2+9*u;cx.save();cx.globalAlpha*=ap;
   soft(tx+tw/2,wl-h*.16,tw*.74+12*u,23*u,'#06262ecc');soft(tx+tw/2,wl-h*.16,tw*.62,16*u,'#06262e99');
   for(let q=0;q<2;q++){const e=(now*.38+j*.33+q*.5)%1;cx.strokeStyle=`rgba(255,240,212,${(.22+.55*v)*(1-e)})`;cx.lineWidth=1.6*u;cx.beginPath();cx.ellipse(x,wl,iw*(.5+e*.75),iw*(.12+e*.22),0,0,TAU);cx.stroke()}
   /* 물 위 */
   cx.save();cx.beginPath();cx.rect(x-iw,y-h,iw*2,h);cx.ellipse(x,wl-.5*u,iw*.50,iw*.10,0,0,Math.PI);cx.rect(x-iw,y-h,iw*2,wl-y+h);cx.clip();sp(im,x,y-h*.10,h,r);cx.restore();
   /* 물에 비친 모습 */
   cx.save();cx.beginPath();cx.rect(x-iw,wl+1*u,iw*2,h*.40);cx.clip();cx.translate(x+Math.sin(now*2.2+j)*1.2*u,wl*2-(y-h*.10)-h*.04);cx.scale(1,-.8);sp(im,0,0,h,-r,1,1,.24);cx.restore();
   soft(x,wl+h*.03,iw*.52,h*.075,'#06262e88');cx.strokeStyle=`rgba(255,246,226,${.55+.35*v})`;cx.lineWidth=1.3*u;cx.beginPath();cx.ellipse(x,wl,iw*.47,iw*.095,0,.15,Math.PI-.15);cx.stroke();
   cx.font=F((17+j*.7)*u);cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle=v>.5?'#fffdf4':'#ffefcf';cx.shadowColor='#04202ae0';cx.shadowBlur=6*u*D;cx.fillText(w,tx,wl-h*.16);cx.restore()}
  return}
 cx.strokeStyle='#fff8eae0';cx.lineWidth=1.5*u;cx.beginPath();cx.moveTo(...p0);cx.quadraticCurveTo(...p1,...p2);cx.stroke();
 /* 감물·쪽물·치자물을 들인 천 */
 const at=s=>[0,1].map(d=>(1-s)*(1-s)*p0[d]+2*s*(1-s)*p1[d]+s*s*p2[d]);
 L.forEach((w,j)=>{const[x0,y0]=at(n>3?.10+j*.235:.12+j*.29),ap=out3((T-.9-j*.12)*2.6);if(ap<=0)return;a.lit[j]+=((on(j)?1:0)-a.lit[j])*.18;const v=a.lit[j],tone=['#b4562e','#2f5d7c','#9a6410'][(j+i)%3],dk=k=>'#'+[1,3,5].map(q=>hex(Math.min(255,parseInt(tone.slice(q,q+2),16)*k))).join('');cx.save();cx.globalAlpha*=ap;cx.font=F(17*u);
  const cw=[...w].map(c=>cx.measureText(c).width),tw=cw.reduce((x,y)=>x+y,0),len=tw+50*u,hh=31*u,left=x0+len>W-10*u?-1:1,amp=k=>(.6+k*3.4)*u,yy=k=>Math.sin(now*2.6-k*4.2+j*1.3)*amp(k)+k*k*7*u-tug*k*16*u;
  const X=k=>x0+left*k*len,half=k=>hh*mix(.16,.5,clamp(k*7)),path=dy=>{cx.beginPath();for(let q=0;q<=22;q++)cx.lineTo(X(q/22),y0+yy(q/22)-half(q/22)+dy);cx.lineTo(X(.945),y0+yy(.945)+dy);for(let q=22;q>=0;q--)cx.lineTo(X(q/22),y0+yy(q/22)+half(q/22)+dy);cx.closePath()};
  path(5*u);cx.fillStyle='#2b1c3838';cx.fill();path(0);const g=cx.createLinearGradient(X(0),0,X(1),0);for(let q=0;q<=6;q++){const k=q/6;g.addColorStop(k,dk((.96+.11*Math.sin(now*2.6-k*4.2+j*1.3+1.2))*(.95+.07*v)))}cx.fillStyle=g;cx.fill();cx.strokeStyle='#fff3dc38';cx.lineWidth=u;cx.stroke();oval(x0,y0,4.2*u,4.2*u,dk(.6));
  cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#fffaf0';let tx=left>0?x0+22*u:x0-len+28*u;[...w].forEach((c,q)=>{const m=tx+cw[q]/2,k=Math.abs(m-x0)/len;cx.save();cx.translate(m,y0+yy(k)+.5*u);cx.rotate(Math.cos(now*2.6-k*4.2+j*1.3)*-.05*left);cx.fillText(c,0,0);cx.restore();tx+=cw[q]});cx.restore()})}
};
const SEQ=[4,7,9,12,10,14,17,13,11,8,6,9,5];
const lifts=()=>{const on=IX.columns&&lvl()==2&&Math.abs(S.pos-IX.columns)<.9;for(let i=0;i<CN;i++){const w=still?.02:.010+.058*Math.pow(.5+.5*Math.sin(now*1.7+i*.85),2)*(.6+.4*Math.sin(i*2.3+1)),d=now-colKick[i],z=on?w+(d<2?.080*Math.exp(-d*2.8)*Math.min(1,d*14):0):0;lift[i]+=(z-lift[i])*.35}};
/* 버스: 바퀴는 따로 돌린다 */
const busAt=(x,y,h,r,spin)=>{const im=IMG.bus,w=h*im.width/im.height;cx.save();cx.translate(x,y);cx.rotate(r);cx.drawImage(im,-w/2,-h/2,w,h);
 for(const[a,b]of[[.226,.860],[.773,.860]]){const rx=w*a-w/2,ry=h*b-h/2,R=h*.128;cx.save();cx.translate(rx,ry);cx.rotate(spin);cx.fillStyle='#3a342f';cx.beginPath();cx.arc(0,0,R*.90,0,TAU);cx.fill();cx.strokeStyle='#5d544c';cx.lineWidth=R*.09;cx.beginPath();cx.arc(0,0,R*.76,0,TAU);cx.stroke();cx.fillStyle='#efe4cc';cx.beginPath();cx.arc(0,0,R*.50,0,TAU);cx.fill();cx.fillStyle='#b9a37e';for(let i=0;i<5;i++){const t=i/5*TAU;cx.beginPath();cx.arc(Math.cos(t)*R*.30,Math.sin(t)*R*.30,R*.075,0,TAU);cx.fill()}cx.restore();cx.fillStyle='#ffffff30';cx.beginPath();cx.arc(rx,ry,R*.5,Math.PI*1.05,Math.PI*1.6);cx.fill()}
 const b=blink(now);if(b>.05){cx.fillStyle='#f0730d';cx.beginPath();cx.ellipse(w*.450,h*.115-h*.075*(1-b),h*.062,h*.082*b,0,0,TAU);cx.fill()}cx.restore()};
const addDrop=(x,y,s)=>{drops.unshift({x,y,s,t:now});drops.length=Math.min(drops.length,4)};
const fade=i=>lvl()!=2?0:clamp(1-Math.abs(i-S.pos)*2.2);
/* 연·돛에 앱 아이콘 그리기: 종이와 대나무살이 비치게 겹쳐 '붙인 스티커'가 아니라 '그린 그림'처럼 */
const TONES2=['#c4694c','#5b8c78','#7768a6','#c08f36','#4d7da1','#b25f7b'];
const toneOf=(im,name)=>{try{const c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,12,12);const d=g.getImageData(0,0,12,12).data;let b=[0,0,0],best=-1;for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),s=(mx-mn)*(mx>60?1:.4);if(s>best){best=s;b=[d[i],d[i+1],d[i+2]]}}if(best<40)throw 0;const y=(b[0]+b[1]+b[2])/3;return'#'+b.map(v=>hex(mix(y,v,.62)*.92)).join('')}catch{let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))|0;return TONES2[Math.abs(h)%6]}};
const paintObj=a=>{const im=IMG[a.raft?'raft':'kite'];if(!im||a.sc)return;const c=document.createElement('canvas'),w=c.width=im.width,h=c.height=im.height,g=c.getContext('2d'),B=a.raft?[.545,.405,.50]:[.5,.545,.54],ic=a.img,z=w*B[2],x=w*B[0]-z/2,y=h*B[1]-z/2;
 g.drawImage(im,0,0);if(!a.raft){g.save();g.beginPath();g.rect(0,0,w,h*.205);g.clip();g.globalCompositeOperation='multiply';g.fillStyle=toneOf(ic,a.name);g.fillRect(0,0,w,h);g.restore()}
 const over=k=>{g.save();g.globalCompositeOperation='multiply';g.globalAlpha=k;g.drawImage(im,x,y,z,z,x,y,z,z);g.restore()};
 if(ic){g.save();g.beginPath();g.roundRect(x,y,z,z,z*.22);g.clip();g.globalAlpha=.95;g.drawImage(ic,x,y,z,z);g.globalAlpha=1;over(.55);g.restore()}
 else{g.fillStyle='#3a2748';g.textAlign='center';g.textBaseline='middle';const s=a.short,rows=s.length>5?[s.slice(0,Math.ceil(s.length/2)),s.slice(Math.ceil(s.length/2))]:[s],f=Math.min(w*.20,w*.76/Math.max(...rows.map(r=>r.length)));g.font=`${f}px "KS Title","Gowun Batang",serif`;rows.forEach((r,j)=>{g.fillText(r.trim(),w*B[0],h*B[1]+(j-(rows.length-1)/2)*f*1.15)})}
 g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);a.obj=c};
/* 앱 아이콘 찾기: 후보 주소를 차례로 (작은 것은 늘리지 않고 이름을 붓글씨로) */
const loadIcon=a=>{const L=[...(a.icons||[])],next=()=>{const s=L.shift();if(!s)return;const i=new Image();i.referrerPolicy='no-referrer';i.onload=()=>{if((i.naturalWidth||256)>=96){a.img=i;paintObj(a)}else next()};i.onerror=next;i.src=s};next();if(!L.length||!a.img)document.fonts?.load('40px "KS Title"',a.short).then(()=>{if(!a.img)paintObj(a)}).catch(()=>{})};

/* ───────── 6. 지도 위의 집·주인공·배 ───────── */
const ZOOM=()=>S.a?4.2:S.b==1?2.6:4.8,appAt=()=>APPS[clamp(Math.round(S.pos),1,N)],spotOf=()=>S.a?appAt().town:S.b==1?PAGES[clamp(Math.round(S.reg),1,Z)].spot:appAt().home;
const VW=a=>a?[vis,1]:[1,HV];
const cam=()=>{const Q=ZOOM(),f=S.f;let z=Math.exp(Math.log(Q)*f);const s=N?spotOf():[.5,HC],k=(1/z-1/Q)/(1-1/Q),v=VW(S.a);let x=mix(s[0],.5,k),y=mix(s[1],S.a?.5:HC,k);if(!S.a&&S.tour>0)z*=1+.55*S.tour;const hv=v[0]/z/2;return[clamp(x,Math.min(.5,hv),Math.max(.5,1-hv)),S.a?clamp(y,.5/z,1-.5/z):y,z]};
const toStage=(uv,c,a)=>{const v=VW(a);return[((uv[0]-c[0])*c[2]/v[0]+.5)*W,((uv[1]-c[1])*c[2]/v[1]+.5)*H]};
/* 집: 기본 세 채 + 후기 하나에 한 채(아홉 채까지). RING=첫 화면(아이콘 둘레), TOWN=지역 화면(마당) */
const RING=[[-33,9],[33,10],[-35,-7],[35,-6],[-50,3],[50,4],[-30,-22],[30,-21],[0,-34]],TOWN=[[0,0],[-1.12,.10],[1.10,.16],[-.55,-.62],[.58,-.58],[1.70,-.42],[-1.72,-.46],[.02,-1.16],[-1.16,-1.02]];
const houses=(i,x,y,hw,at,t0,al)=>{if(al<=.01||!IMG.house3||!IMG.house2||!IMG.house1)return;const a=APPS[i],bt=built[a.id]||0,n=Math.min(at==TOWN&&PAGES[a.z].apps.length>2?6:9,a.houses),o=[...Array(n).keys()].sort((p,q)=>at[p][1]-at[q][1]);cx.save();cx.globalAlpha*=al;
 for(const j of o){const nw=bt&&j==n-1,q=back((nw?now-bt:t0-.12-j*.09)/.5);if(q<=0)continue;const s=at==RING?u:hw,hx=x+at[j][0]*s,hy=y+at[j][1]*s,im=IMG['house'+(1+(j*2+i)%3)],h=hw*im.height/im.width;soft(hx+hw*.06,hy+h*.44,hw*.62,h*.24,'#2b1c3880');sp(im,hx,hy+h*.5*(1-q),hw/im.width*im.height*Math.max(.01,q),0,1,1);
  if(a.fresh&&j==0||nw)for(let m=0;m<4;m++){const e=(now*.42+m/4)%1;soft(hx+hw*.20+Math.sin(e*5+now)*hw*.12,hy-h*.52-e*hw*1.1,hw*(.10+e*.26),hw*(.10+e*.24),`#fffaf0${hex((1-e)*Math.min(1,e*6)*190)}`)}}cx.restore()};
const actor=(i,x,y,h,al)=>{if(al<=.01)return;const a=APPS[i],s=a.scene,t=now+i*1.7;cx.save();cx.globalAlpha*=al;let r=0,sx=1,sy=1;
 if(!a.sc){if(a.raft){soft(x,y+h*.5,h*.55,h*.08,'#2b1c3888');sp(a.obj,x,y+Math.sin(t*1.1)*2*u,h,Math.sin(t*.8)*.02)}else sp(a.obj,x+Math.sin(t*.8)*4*u,y+Math.sin(t*.7)*5*u,h,-.12+Math.sin(t)*.05);cx.restore();return}
 if(s=='hill'){y+=Math.sin(t*.9)*6*u;x+=Math.sin(t*.55)*5*u;r=Math.sin(t*.7)*.06}if(s=='cave'){const q=Math.sin(t*2.2)*.02;sx-=q;sy+=q}if(s=='columns'){y-=Math.abs(Math.sin(t*2.1))*9*u;r=Math.sin(t*1.05)*.12}if(s=='pool')y+=Math.sin(t*1.6)*5*u;if(s=='deep')y+=Math.sin(t*1.1)*2*u;
 if(s!='hill'&&s!='pool')soft(x,y+h*.47,h*(s=='road'?.80:.44),h*.10,'#2b1c3899');if(s=='pool')for(let j=0;j<3;j++){const q=((now*.4+j/3)%1);cx.strokeStyle=`rgba(255,255,255,${.7*(1-q)})`;cx.lineWidth=1.6*u;cx.beginPath();cx.ellipse(x,y+h*.62,h*(.2+q*.7),h*(.07+q*.24),0,0,TAU);cx.stroke()}
 s=='road'?IMG.bus&&busAt(x,y,h,Math.sin(t*9)*.008,now*3):sp(IMG[KEY[s]],x,y,h,r,sx,sy);cx.restore()};
let shipAt=[-99,-99];
const drawHome=(c,al)=>{if(al<=0)return;const P=(x,v)=>toStage([x,iv(v)],c,0);cx.save();cx.globalAlpha=al;
 /* 일주도로를 도는 버스 */
 if(IMG.bus){const a=now*.11,[x,y]=P(.497+Math.cos(a)*.375,.447+Math.sin(a)*.152),dir=-Math.sin(a)>0?1:-1,h=17*u;cx.save();cx.translate(x,y);cx.scale(dir,1);soft(0,h*.45,h*.8,h*.16,'#2b1c3899');busAt(0,0,h,0,now*5);cx.restore()}
 /* 제주항으로 들어오는 배: 새 앱이 오면 이 배가 싣고 온다 */
 {const at=arr?now-arr.t:0,k=arr?Math.min(.58,at/2.1*.58)+Math.max(0,at-3)*.2:still?.62:(hclock/15)%1,q=ss(0,.58,k),[x,y]=P(mix(.318,.350,q)-Math.sin(q*3.14)*.022,mix(.146,.226,q)),h=(arr?34:27)*u,a=al*Math.min(1,k*14)*clamp((1-k)*12),mv=1-q;shipAt=[x,y];cx.globalAlpha=a;for(let j=0;j<6;j++){const e=(now*.5+j/6)%1;soft(x-h*.8-e*30*u,y+h*.36-e*3*u,(3+e*9)*u,(1.5+e*3)*u,`#ffffff${hex((1-e)*150*clamp(mv*6))}`)}sp(IMG.ferry,x,y+Math.sin(now*1.8)*1.3*u,h,Math.sin(now*1.3)*.03);cx.globalAlpha=al}
 for(let i=1;i<=N;i++){if(!APPS[i].pin)continue;const[x,y]=toStage(APPS[i].home,c,0),nw=arr&&arr.ids.has(APPS[i].id);houses(i,x,y,18*u,RING,still?9:nw?now-arr.t-2.2:arr?9:hclock-.2-i*.10,1)}
 /* 바다에 적은 지역 이름을 실제 자리와 잇는 점선 */
 for(const z of zones){const g=z._z,[lx,ly]=toStage(g.label,c,0),[tx,ty]=P(...g.tie),up=ty<ly,b=z.offsetHeight/2-2*u,y0=up?ly-b:ly+b;if(Math.abs(ty-ly)<b+6*u)continue;const x0=clamp(lx,z.offsetWidth/2+6,W-z.offsetWidth/2-6);cx.lineCap='round';cx.setLineDash([.1,5.5*u]);for(const[k,w]of[['#2b1c3870',3.6],['#fff8ea',2.2]]){cx.strokeStyle=k;cx.lineWidth=w*u;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(tx,ty);cx.stroke()}cx.setLineDash([]);oval(tx,ty,4.8*u,4.8*u,'#2b1c38');oval(tx,ty,3.2*u,3.2*u,'#ffb92e')}
 cx.restore()};
const hide=el=>{el.style.visibility='hidden'};
const put2=(el,x,y,al,s=1)=>{const w=el.offsetWidth/2+6;x=clamp(x,w,W-w);el.style.visibility=al>.02?'visible':'hidden';el.style.opacity=al;el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)${s!=1?` scale(${s})`:''}`};
const drawRegion=(r,c,al,dx)=>{const pg=PAGES[r];pg.apps.forEach((i,n)=>{const a=APPS[i],t0=still?9:rclock[r],s=q=>{const[x,y]=toStage(q,c,1);return[x+dx,y]},[hx,hy]=s(a.town),[ax,ay]=s(a.who),[gx,gy]=s(a.sign);
  houses(i,hx,hy,(pg.apps.length>2?31:38)*u,TOWN,t0-n*.15,al);const me=S.a==1&&S.b==2&&S.f>0&&i==Math.round(S.pos);if(!me)actor(i,ax+(a.scene=='road'?Math.sin(now*.5)*16*u:0),ay,a.size*H,al);const e=out3((t0-.5-n*.15)*2.4),el=signs[i-1],lim=zTop-(pg.apps.length-1-n)*(el.offsetHeight+4)-el.offsetHeight/2,sy=Math.min(gy,lim);put2(el,gx,sy+(1-e)*14,al*e*(me?1-clamp(S.f*4):1))})};

/* ───────── 7. 한 장면 그리기 ───────── */
const setT=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t||blank)};
const layer=(q,a)=>{const e=$(q);e.style.visibility=a>.02?'visible':'hidden';e.style.opacity=a;e.classList.toggle('on',a>.6)};
/* WebGL 이 없는 휴대폰: 같은 그림을 멈춘 채로 겹쳐 보여 준다 */
const flat=(n,c,v,al)=>{const q=TEX[n];if(!q||!q.b||al<=0)return;const b=q.b,cw=g2.canvas.width,ch=g2.canvas.height,r=q.r||1,sw=v[0]/c[2]*b.width*r*MW/W,sh=v[1]/c[2]*b.height;g2.globalAlpha=al;g2.drawImage(b,(.5+(c[0]-.5)*r)*b.width-sw/2,c[1]*b.height-sh/2,sw,sh*(H+B)/H,0,0,cw,ch);g2.globalAlpha=1};
const G0=new Float32Array(4),HZW={k_seong:.53},gOf=a=>{if(!a||a.sc)return G0;const h=TEX[a.tex]?.r&&HZW[a.tex];return h?[h,a.g[1],a.g[2],a.g[3]]:a.g};
const frame=ms=>{if(!run)return;requestAnimationFrame(frame);if(!W)return;const s=ms/1000,dt=Math.min(.05,s-last||0);last=s;if(frozen&&(S.f<.02||S.f>.98)&&!arr)return;now+=dt;
 if(arr&&now-arr.t>4.4){arr=null;hclock=9;hello()}
 const L0=lvl(),c=cam(),p=clamp(S.pos,.7,N+.12),lo=clamp(Math.floor(p),1,Math.max(1,N)),hi=Math.min(N,lo+1),pm=p<1||lo>=N?0:p-lo,g=clamp(S.reg,1,Math.max(1,Z)),gl0=clamp(Math.floor(g),1,Math.max(1,Z)),gh=Math.min(Z,gl0+1),gm=gl0>=Z?0:g-gl0;
 const wH=S.a==0?1-S.f:0,wR=S.a==1?1-S.f:S.b==1?S.f:0,wP=S.b==2?S.f:0;
 for(let i=1;i<=N;i++){const d=Math.abs(i-S.pos);if(L0==2&&d<.35)clock[i]+=dt;else if(wP<.5||d>.75){clock[i]=0;if(i==IX.columns)song=null}}
 for(let i=1;i<=Z;i++){if(wR>.45&&Math.abs(i-S.reg)<.6)rclock[i]+=dt;else if(wR<.1||Math.abs(i-S.reg)>.9)rclock[i]=0}hclock=wH>.5&&S.tour<.6?hclock+dt:wH<.1?3:hclock;
 if(IX.columns)lifts();cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,MW,H);cx.setTransform(D,0,0,D,(MW-W)/2*D,0);DRAW.kick=0;ring=-1;for(const t of signs)hide(t);
 if(L0==2)for(const i of new Set([lo,hi])){const d=i-p,al=clamp(1-Math.abs(d)*1.9);if(al<=0)continue;cx.save();cx.globalAlpha=al;const a=APPS[i];DRAW[a.sc?a.scene:'sky'](still?(a.sc?a.sc.t0:9):clock[i],d*TR*H,i);cx.restore()}
 const tA=S.tour>0?ss(.52,.2,S.tour):1,hA=ss(.72,1,wH)*tA;
 if(wH>.55){drawHome(c,hA);let zi=0;for(const e of zones)put2(e,...toStage(e._z.label,c,0),hA);mks.forEach((e,j)=>{const a=APPS[e._i],[x,y]=toStage(a.home,c,0),q=arr?arr.ids.has(a.id)?back((now-arr.t-1.9)/.55):1:still||hclock>2?1:back((hclock-.12-j*.045)/.42);put2(e,x,y+4-(1-Math.min(1,q))*26*u,hA*clamp(q*3),Math.max(.01,q))});const[nx,ny]=toStage([.665,iv(.158)],c,0);NEWS&&!arr&&H>=720?put2(news,nx,Math.max(ny,helloB+20*u),hA):hide(news)}
 else for(const e of[...zones,...mks,news])hide(e);
 if(wR>.55&&Z){const al=ss(.7,1,wR),cc=S.a==1?c:[.5,.5,1+(1-S.f)*.3];if(gm>0&&L0==1){drawRegion(gl0,cc,clamp(1-gm*2.2),-gm*TR*W);drawRegion(gh,cc,clamp(1-(1-gm)*2.2),(1-gm)*TR*W)}else drawRegion(Math.round(g),cc,al,0)}
 /* 들어가는 동안 주인공이 커지며 제 자리로 */
 if(S.b==2&&S.f>0&&S.f<.98&&S.tour<=0&&N){const i=clamp(Math.round(S.pos),1,N),a=APPS[i],s=a.scene,[x0,y0]=toStage(S.a?a.who:a.home,c,S.a),q=io(clamp(S.f*1.15-.05)),h0=(S.a?a.size:.05)*H*Math.pow(c[2],.75),t=a.to,k=s=='hill'&&IMG.balloon&&IMG.balloonBody?IMG.balloon.height/IMG.balloonBody.height:1;let x=mix(x0,t[0]*W,q),y=mix(y0,(t[1]+(s=='hill'?t[2]*(k-1)/2:0))*H,q),al=S.a?1:clamp(S.f*5);if(s=='road'){x=x0;y=y0;al*=1-clamp(S.f*1.7-.3)}if(s=='columns')al*=1-ss(.8,1,S.f)*.4;if(!a.sc)al*=1-ss(.62,.92,S.f);actor(i,x,y,mix(h0,t[2]*H*k,s=='road'?0:q),al)}
 /* 바탕 그림 */
 {let A,B2,ka=0,kb=0,ga=G0,gb=G0,m,mode,ca,cb,va,vb;const cur=APPS[clamp(Math.round(p),1,Math.max(1,N))],pg=PAGES[clamp(Math.round(g),1,Math.max(1,Z))];
  if(L0==2){const a=APPS[lo],b=APPS[hi];A=a.tex;B2=b.tex;ka=a.k;kb=b.k;ga=gOf(a);gb=gOf(b);m=pm;mode=0;const j=Math.sin(m*Math.PI)*.10;ca=[.5,p<1?.5-(1-p)*.1:p>N?.5+(p-N)*.1:.5,1+j+(p<1||p>N?.25:0)];cb=[.5,.5,1+j];va=vb=VW(1)}
  else if(L0==1){A=PAGES[gl0].tex;B2=PAGES[gh].tex;ka=PAGES[gl0].k;kb=PAGES[gh].k;m=gm;mode=2;ca=cb=[.5,.5,1+Math.sin(m*Math.PI)*.08];va=vb=VW(1)}
  else{A=S.a?pg.tex:'j_home';ka=S.a?pg.k:0;if(S.b==1&&pg){B2=pg.tex;kb=pg.k}else if(cur){B2=cur.tex;kb=cur.k;gb=gOf(cur)}m=L0==0||!B2?0:S.f;mode=1;ca=c;cb=[.5,.5,1+(1-S.f)*.3];va=VW(S.a);vb=VW(1)}
  if(gl){gl.uniform2f(U.full,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.uniform2f(U.res,W,H);gl.uniform1f(U.t,now);gl.uniform1f(U.cl,S.tour>0?S.tour:0);gl.uniform1f(U.bl,(H+B)/H);{const o=(n,l)=>{const q=TEX[n];if(q)q.e=!wide||n=='s_cave'?0:q.r?Math.max(0,q.e-dt*1.5):1;gl.uniform2f(l,q?.r||1,q?.e||0)};o(A,U.ra);if(B2)o(B2,U.rb)}setT(0,TEX[A]?.t);setT(1,TEX[B2]?.t);gl.uniform1f(U.ka,ka);gl.uniform1f(U.kb,kb);gl.uniform4fv(U.ga,ga);gl.uniform4fv(U.gb,gb);gl.uniform1f(U.mode,mode);gl.uniform1f(U.m,m);gl.uniform3fv(U.ca,ca);gl.uniform3fv(U.cb,cb);gl.uniform2fv(U.va,va);gl.uniform2fv(U.vb,vb);gl.uniform1fv(U.hp,lift);
   const dd=new Float32Array(16);drops.forEach((q,i)=>{dd[i*4]=q.x;dd[i*4+1]=q.y+((IX.pool||0)-p)*TR*(L0==2?1:0);dd[i*4+2]=now-q.t;dd[i*4+3]=now-q.t<9?q.s:0});gl.uniform4fv(U.dr,dd);gl.uniform3f(U.so,.5,.545,ring);gl.uniform1f(U.beat,IX.cave&&Math.abs(S.pos-IX.cave)<.5?S.glow:DRAW.kick||0);gl.drawArrays(gl.TRIANGLES,0,3);sky()}
  else{g2.fillStyle='#fff6e6';g2.fillRect(0,0,g2.canvas.width,g2.canvas.height);flat(A,ca,va,1);if(B2)flat(B2,cb,vb,m)}}
 layer('#home',ss(.72,1,wH));layer('#region',ss(.7,1,wR));layer('#place',ss(.65,1,wP));
 infos.forEach((el,i)=>{const a=wP>.6?clamp(1-Math.abs(i+1-S.pos)*2.6):0;el.style.visibility=a>.01?'visible':'hidden';el.style.opacity=a;el.style.pointerEvents=a>.6?'auto':'none';el.style.transform=`translateY(${(i+1-S.pos)*60}px)`});
 zinfos.forEach((el,i)=>{const a=wR>.6?clamp(1-Math.abs(i+1-S.reg)*2.6):0;el.style.visibility=a>.01?'visible':'hidden';el.style.opacity=a;el.style.pointerEvents=a>.6?'auto':'none';el.style.transform=`translateX(${(i+1-S.reg)*70}px)`});
 if(L0!=2||!IX.road||Math.abs(IX.road-p)>.5)hide(rBus);if(L0!=2||!IX.cave||Math.abs(IX.cave-p)>.5){hide(rIn);hide(rOut)}
 if(!Z)return;marks.forEach((b,i)=>b.classList.toggle('on',Math.round(S.pos)==i+1));const nx=PAGES[Math.round(g)%Z+1],nb=$('#next');if(nb.dataset.z!=nx.title){nb.dataset.z=nx.title;$('#next span').textContent=nx.title}
 const fr=S.a?PAGES[appAt().z].title:'제주 전체';if($('#from').textContent!=fr)$('#from').textContent=fr};
const size=()=>{const b=root.getBoundingClientRect(),w=b.width;B=parseFloat(getComputedStyle(root).getPropertyValue('--bleed'))||0;const h=b.height-B;if(!w||h<=0)return;const wide0=wide;const q=Math.min(w,h*.60);wide=w>q+2;root.classList.toggle('wide',wide);stage.style.width=q+'px';MW=w;W=q;H=h;D=Math.min(devicePixelRatio||1,2.5);u=clamp(Math.min(W/390,H/800),.72,1.5);vis=(W/H)/(864/1536);
 /* 섬과 지역 이름이 제목(없으면 위 단추)과 아래 단추 사이에 꼭 들어가게: 세로가 짧으면 섬을 조금 눕힌다 */
 const hl=$('#hello'),dk=$('#dock'),tp=$('#top'),small=getComputedStyle(hl).position=='absolute',t0=small?tp.offsetTop+tp.offsetHeight:hl.offsetTop+hl.offsetHeight,b0=dk.offsetHeight?dk.offsetTop:H-24,c0=dense?.155:.190,c1=.728,ph0=W*TH/1024,st=clamp((b0-t0)/(iv(c1-c0)*ph0),.92,1.2),ph=ph0*st,mid=(t0+b0)/2;HV=H/ph;helloB=t0;news.innerHTML=NEWS;const zi=zinfos[0];zTop=zi?zinfos.reduce((m,e)=>Math.min(m,e.offsetTop),H)+44:H*.7;HC=iv((c0+c1)/2)+(H/2-mid)/ph;   // 섬 가운데를 제목과 아래 단추 사이에 맞춘다
 const a=$('#gl'),f=$('#fx'),g=Math.min(D,MW*H>9e5?1.25:2);a.width=MW*g;a.height=(H+B)*g;f.width=MW*D;f.height=(H+B)*D;gl&&gl.viewport(0,0,a.width,a.height);if(wide&&!wide0&&open.on){tex('j_home');tex(curTex());preload()}};
/* 시계가 있는 맨 위 띠를 지금 그림의 맨 위 색으로: 그림이 화면 끝까지 이어져 보인다 */
const sky=()=>{if(!gl||wide||now-tintAt<.35)return;tintAt=now;const w=gl.drawingBufferWidth,d=new Uint8Array(w*4);gl.readPixels(0,gl.drawingBufferHeight-1,w,1,gl.RGBA,gl.UNSIGNED_BYTE,d);const c=[0,0,0];for(let i=0;i<d.length;i++)if(i%4<3)c[i%4]+=d[i];const v=c.map(x=>Math.round(x/w));if(tint&&v.every((x,i)=>Math.abs(x-tint[i])<5))return;tint=v;H$.tint&&H$.tint(v)};

/* ───────── 8. 앱 목록 → 지역·동네 (앱을 추가·삭제하면 여기만 다시 돈다) ───────── */
const X=s=>H$.esc(s);
const build=()=>{const per=H<720?2:3,had=N?APPS[clamp(Math.round(S.pos),1,N)]?.id:null,hz=Z?PAGES[clamp(Math.round(S.reg),1,Z)]?.zone:null;APPS=[null];PAGES=[null];IX={};
 const live=H$.zones.filter(z=>H$.apps.some(a=>a.zone==z.name)),max=(dense=live.length>3||live.some(z=>!GEO[z.name].pins[0].length))?2:3;
 for(const z of live){const geo=GEO[z.name],L=H$.apps.filter(a=>a.zone==z.name).sort((a,b)=>(SCN[a.scene]?.lot??9)-(SCN[b.scene]?.lot??9)||a.born-b.born),cnt=Math.ceil(L.length/per);
  /* 첫 화면에는 새로 온 앱과 후기가 많은 앱부터 */
  const show=new Set([...L].sort((a,b)=>(b.fresh?1:0)-(a.fresh?1:0)||b.houses-a.houses).slice(0,max));let pin=0,gen=0;
  L.forEach((ap,j)=>{const pg=Math.floor(j/per),inPg=Math.min(per,L.length-pg*per),lot=geo.lots[inPg>2?1:0][j%per],sc=SCN[ap.scene],P=pg*per==j?PAGES.push({zone:z.name,eup:z.eup,say:z.say,spot:geo.spot,tex:geo.tex,k:geo.k,apps:[],title:`${z.eup} ${z.name}${cnt>1?` ${pg+1}`:''}`,n:L.length,part:cnt>1?`${pg+1}/${cnt}`:''}):0;
   const a={...ap,sc,town:lot.town,sign:lot.sign,who:lot.who,z:PAGES.length-1,size:sc?sc.size:geo.raft?.12:.135,k:sc?sc.k:20,tex:sc?sc.tex:geo.sky,bg:sc?sc.bg:geo.bg,raft:!sc&&!!geo.raft,to:sc?sc.to:geo.raft?[.335,.432,.375]:[.40,.232,.235],lit:[0,0,0,0]};
   if(sc&&inPg>2&&ap.scene=='road')a.who=[lot.town[0]>.5?lot.town[0]-.34:lot.town[0]+.36,lot.town[1]+.01];
   if(!sc){a.g=new Float32Array([geo.hz,gen%2,gen%3,geo.raft?1:0]);gen++}
   if(show.has(ap)){const q=geo.pins[dense?1:0][pin++];a.pin=1;a.home=[q[0],iv(q[1])]}else a.home=geo.spot;
   const i=APPS.push(a)-1;PAGES[PAGES.length-1].apps.push(i);if(sc)IX[ap.scene]=i;else{loadIcon(a);paintObj(a)}})}
 N=APPS.length-1;Z=PAGES.length-1;clock=new Float64Array(N+2);rclock=new Float64Array(Z+2);poke=[];
 const act=(a,c='go')=>H$.act(a.id,c),ico=(a,z)=>H$.icon(a.id,z),L=APPS.slice(1);
 $('#pins').innerHTML=live.map((z,i)=>{const n=L.filter(a=>a.zone==z.name),r=PAGES.findIndex(p=>p&&p.zone==z.name);return`<button type="button" class="map zone" data-zone="${r}"><small>${z.eup}${n.some(a=>!a.pin)?` 앱 ${n.length}개`:''}</small><span data-t="${z.name}">${z.name}</span></button>`}).join('')+L.map((a,i)=>a.pin?`<button type="button" class="map mk${a.fresh?' new':''}" data-go="${i+1}">${ico(a,42)}<span>${X(a.short)}</span></button>`:'').join('')+'<button type="button" class="map" id="news"></button>';
 $('#signs').innerHTML=L.map((a,i)=>`<button type="button" class="sign" data-go="${i+1}">${ico(a,42)}<span><small>${X(a.vil)}${a.tag?` · ${a.tag}`:''}</small><b>${X(a.nick)}</b></span></button>`).join('');
 $('#zinfos').innerHTML=PAGES.slice(1).map(z=>`<section class="zinfo"><small>${z.eup}${z.part?` · ${z.part}`:''}</small><h2 class="t">${z.zone}</h2><p>${z.say}</p>${z.apps.map(i=>{const a=APPS[i];return`<div class="row">${ico(a,46)}<button type="button" class="n" data-go="${i}"><b>${X(a.nick)}</b><span>${X(a.vil)}${a.want?` · ${X(a.want)}`:''}</span></button>${act(a)}</div>`}).join('')}<p class="end">${z.part&&z.part.split('/')[0]!=z.part.split('/')[1]?`${z.zone} 앱 ${z.n}개 가운데 ${z.apps.length}개예요. 옆으로 밀면 더 있어요.`:`${z.zone} 앱은 ${z.n>1?`이 ${z.n}개가`:'이 앱 하나가'} 전부예요.`}</p></section>`).join('');
 $('#infos').innerHTML=L.map((a,i)=>`<section class="info${a.raft?' sea':''}" style="--bg:${a.bg}"><small>${PAGES[a.z].eup} ${X(a.vil)}</small><h2 class="t">${X(a.nick)}</h2><p>${X(a.say)}</p><div class="row">${ico(a,52)}<button type="button" class="more" data-more="${X(a.id)}">설명 보기</button>${act(a)}</div></section>`).join('');
 $('#ruler').innerHTML=N>1&&N<=12?L.map((a,i)=>`<button type="button" data-go="${i+1}" class="${i&&a.z!=L[i-1].z?'gap':''}" aria-label="${X(a.vil)} ${X(a.nick)}"><i></i></button>`).join(''):'';
 arr||hello();$('#next').hidden=Z<2;
 infos=[...root.querySelectorAll('.info')];zinfos=[...root.querySelectorAll('.zinfo')];zones=[...root.querySelectorAll('.zone')];mks=[...root.querySelectorAll('.mk')];signs=[...root.querySelectorAll('.sign')];marks=[...root.querySelectorAll('#ruler button')];news=$('#news');zones.forEach(e=>e._z=GEO[PAGES[+e.dataset.zone].zone]);mks.forEach(e=>e._i=+e.dataset.go);
 /* 보고 있던 자리를 지킨다. 그 앱이 없어졌으면 제주 전체로 */
 const i=had?APPS.findIndex(a=>a&&a.id==had):-1,r=hz?PAGES.findIndex(p=>p&&p.zone==hz):-1;kill();if(S.f>.02&&((S.b==2&&i<0)||(S.b==1&&r<0))){S.a=0;S.b=1;S.f=0;H$.lost&&H$.lost()}S.pos=i>0?i:1;S.reg=i>0&&S.b==2?APPS[i].z:r>0?r:1;if(S.f>.5)S.f=1;else S.f=0};
const setApps=(apps,{zones:z,quick='',news:nw='',dock=''}={})=>{if(z)H$.zones=z;const sig=JSON.stringify([apps,H<720]);H$.apps=apps;NEWS=nw;$('#quick').innerHTML=quick;$('#dock').classList.toggle('empty',!quick);$('#key').hidden=!apps.length||apps.every(a=>a.houses>=9);$('#none').innerHTML=apps.length?'':dock;if(sig!=SIG){SIG=sig;build()}size();if(open.on)preload()};

/* ───────── 9. 오가기 ───────── */
let tw=null,tl=null;const kill=()=>tw&&tw.kill();
const settle=()=>{if(S.f>.98)S.f=1;else if(S.f<.02){S.f=0;if(S.a==1){S.b=1;S.a=0;S.f=1}}};
const dive=(b,d)=>{S.b=b;S.f=0;tw=gsap.to(S,{f:1,duration:still?.01:d,ease:'power2.inOut',onComplete:settle})};
const now2=()=>{kill();tl&&tl.kill();S.tour=0;arr&&hello();arr=null;const l=lvl();if(l<0)S.f=S.f>.5?1:0;if(S.f==0&&S.a==1){S.a=0;S.b=1;S.f=1}return lvl()};
/* 그림이 아직 안 왔으면 잠깐(최대 1.6초) 기다렸다 들어간다 */
let wid=0;const wait=async(p,ok)=>{const id=++wid;if(ok)return true;root.classList.add('busy');await Promise.race([p,new Promise(r=>setTimeout(r,1600))]);if(id==wid)root.classList.remove('busy');return id==wid};
const go=async i=>{if(!N)return;i=clamp(i,1,N);if(!await wait(wantFor(i),TEX[APPS[i].tex]?.ok)||!APPS[i])return;wantFor(i+1);wantFor(i-1);const l=now2();if(l==2){const d=Math.abs(i-S.pos);tw=gsap.to(S,{pos:i,duration:still?.01:clamp(.75+d*.28,.6,1.9),ease:d>1.2?'power2.inOut':'power3.out'});H$.at&&H$.at(APPS[i].id);look(APPS[i].z);return}
 H$.nav&&H$.nav(2);S.pos=i;clock[i]=0;S.a=l;if(l==1)S.reg=APPS[i].z;dive(2,1.35);H$.at&&H$.at(APPS[i].id);look(APPS[i].z)};
const look=r=>H$.look&&PAGES[r]&&H$.look(PAGES[r].zone);
const goZone=async r=>{if(!Z)return;r=clamp(r,1,Z);look(r);if(!await wait(tex(PAGES[r].tex),TEX[PAGES[r].tex]?.ok)||!PAGES[r])return;const l=now2();if(l==1){tw=gsap.to(S,{reg:r,duration:still?.01:Math.abs(r-S.reg)>1.5?1.1:.8,ease:'power3.out'});return}if(l==2)return;H$.nav&&H$.nav(1);S.reg=r;rclock[r]=0;S.a=0;dive(1,1.25)};
const rise=()=>{kill();S.pos=clamp(Math.round(S.pos),1,Math.max(1,N));if(S.b==2&&S.a==1&&N)S.reg=APPS[S.pos].z;S.reg=clamp(Math.round(S.reg),1,Math.max(1,Z));if(lvl()==0)return;tw=gsap.to(S,{f:0,duration:still?.01:1.05,ease:'power2.inOut',onComplete:settle})};
const goHome=()=>{const l=lvl();if(l==0)return;if(l==2)S.a=0;rise()};
/* 휴대폰 뒤로 가기와 같은 길: 화면 기록이 있으면 index.html 이 to() 를 부른다 */
const up=()=>H$.back?H$.back():rise();
const to=l=>{if(S.tour>0)return;let c=lvl();if(c<0){kill();S.f=S.f>.5?1:0;settle();c=lvl()}if(l>=c)return;if(l==0){if(c==2)S.a=0;rise()}else if(c==2){S.a=1;S.reg=APPS[clamp(Math.round(S.pos),1,N)].z;tex(PAGES[S.reg].tex);rise()}};
let dn=null;const xy=e=>{const b=stage.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
const hit=el=>{const d=el.dataset;d.zone?goZone(+d.zone):d.go?go(+d.go):el.id=='news'&&H$.port()};
const upP=e=>{if(!dn)return;const q=dn,d=e.clientY-q.y,dx=e.clientX-q.x,ms=Math.max(1,performance.now()-q.t);dn=null;if(q.mv<8){q.tg?hit(q.tg):tap(e);return}
 if(q.l==1){const v=dx/ms,s=Math.round(q.r);if(Math.abs(d)>Math.abs(dx)*1.4&&d>H*.12)return up();goZone(dx<-W*.14||v<-.45?s+1:dx>W*.14||v>.45?s-1:s);return}
 if(q.l!=2)return;const v=d/ms;if(q.p<1.05&&d>H*.12){S.pos=1;return up()}const s=Math.round(q.p);go(d<-H*.10||v<-.45?s+1:d>H*.10||v>.45?s-1:s)};
const tap=e=>{const[x,y]=xy(e),l=lvl(),c=cam();if(!N)return;
 if(l<2&&l>=0){if(!l&&Math.hypot(shipAt[0]-x,shipAt[1]-y)<36)return H$.port();let bi=0,bd=1e9;(l?PAGES[Math.round(S.reg)].apps:APPS.map((a,i)=>a&&a.pin?i:0).filter(Boolean)).forEach(i=>{for(const q of l?[APPS[i].town,APPS[i].who]:[APPS[i].home]){const[a,z]=toStage(q,c,l),d=Math.hypot(a-x,z-y);if(d<bd){bd=d;bi=i}}});if(bd<H*(l?.10:.055))go(bi);return}
 if(l!=2)return;const i=Math.round(S.pos),s=APPS[i].scene;if(Math.abs(i-S.pos)>.05)go(i);poke[i]=now;if(!APPS[i].sc)return;if(s=='pool')addDrop(x/W,y/H,.6);if(s=='deep')clock[i]=.3;if(s=='columns'){const v=(x/W-.5)*vis+.5,j=SEAM.findIndex((s,n)=>v>=s&&v<SEAM[n+1]);if(y>H*.30&&y<H*.60&&j>=0){colKick[j]=now;tone(TONES[clamp(j-3,0,TONES.length-1)],0)}else play(i)}};
/* 소리: 누를 때만 난다 */
const TONES=[392,440,523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5,1568,1760,2093,2349,2637];
let ac=null;const tone=(q,at)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const t=ac.currentTime+.02+at;for(const[mu,g]of[[1,.13],[2,.035],[.5,.05]]){const o=ac.createOscillator(),a=ac.createGain();o.type='sine';o.frequency.value=q*mu;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.02);a.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+1.35)}}catch{}};
const play=i=>{const s=song=now;SEQ.forEach((c,k)=>tone(TONES[c-3],k*.44));setTimeout(()=>{if(song===s){song=null;clock[i]=.5}},SEQ.length*440)};
/* 오른쪽 목록에서 마우스를 댄 앱이 지도에서 한 번 뛴다 */
const hop=id=>{if(still)return;const l=lvl(),e=(l==0?mks:l==1?signs:[]).find(e=>APPS[l==0?e._i:+e.dataset.go]?.id==id);e?.querySelector('.ico')?.animate([{transform:'none'},{transform:'translateY(-13px) scale(1.12)',offset:.35},{transform:'translateY(1px) scale(1.04,.94)',offset:.7},{transform:'none'}],{duration:460,easing:'ease-out'})};
const hello=t=>{$('#hello').textContent=t||(N?'어느 동네로 갈까요?':'첫 앱을 기다리고 있어요')};
const skip=()=>{tl&&tl.kill();arr&&hello();arr=null;if(S.tour>0)tl=gsap.to(S,{tour:0,duration:.4,ease:'power2.out'})};
/* 새 앱이 배를 타고 와서 동네에 자리 잡는 장면 */
const arrive=ids=>{kill();tl&&tl.kill();S.tour=0;S.a=0;S.b=1;S.f=0;hclock=9;arr=still?null:{ids:new Set(ids),t:now};if(arr)hello(ids.length>1?`새 앱 ${ids.length}개가 들어와요`:'새 앱이 들어와요')};
/* 후기를 남기면 그 동네에 집이 한 채 */
const house=id=>{setTimeout(()=>{built[id]=now},still?50:1300)};

const listen=()=>{
 root.addEventListener('pointerdown',e=>{if(e.target.closest('a'))return;const tg=e.target.closest('.map,.sign');if(!tg&&e.target.closest('button,input'))return;if(S.tour>0||arr){skip();return}dn={tg,y:e.clientY,x:e.clientX,p:S.pos,r:S.reg,t:performance.now(),mv:0,l:lvl()};if(dn.l>=0)kill();try{root.setPointerCapture(e.pointerId)}catch{}});
 root.addEventListener('pointermove',e=>{if(!dn)return;const d=e.clientY-dn.y,dx=e.clientX-dn.x;dn.mv=Math.max(dn.mv,Math.hypot(d,dx));if(dn.mv<7)return;
  if(dn.l==2){let p=dn.p-d/(H*TR);if(p<1)p=1-(1-p)*.35;if(p>N)p=N+(p-N)*.2;S.pos=p;wantFor(Math.floor(p));wantFor(Math.ceil(p))}else if(dn.l==1)S.reg=clamp(dn.r-dx/(W*TR),1,Z)});
 root.addEventListener('pointerup',upP);root.addEventListener('pointercancel',()=>{if(dn&&dn.l==2)go(Math.round(S.pos));if(dn&&dn.l==1)goZone(Math.round(S.reg));dn=null});
 let wl=0,wa=0;root.addEventListener('wheel',e=>{e.preventDefault();if(S.tour>0||arr)return skip();const n=performance.now();if(n<wl)return;const l=lvl();wa+=l==1&&Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(wa)<36)return;const d=Math.sign(wa);wa=0;wl=n+950;if(l==1)goZone(Math.round(S.reg)+d);if(l==2)d<0&&Math.round(S.pos)==1?up():go(Math.round(S.pos)+d)},{passive:false});
 addEventListener('keydown',e=>{if(!run||frozen||e.defaultPrevented||e.target.closest?.('input,textarea,select'))return;const k=e.key,l=lvl();if(k=='Escape'&&l>0)return up();if(l==1){if(k=='ArrowRight')goZone(Math.round(S.reg)+1);if(k=='ArrowLeft')goZone(Math.round(S.reg)-1)}if(l==2){if(k=='ArrowDown'||k=='PageDown')go(Math.round(S.pos)+1);if(k=='ArrowUp'||k=='PageUp')Math.round(S.pos)==1?up():go(Math.round(S.pos)-1)}});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.matches('.map,.sign')){if(!e.detail)hit(b);return}
  if(d.go)go(+d.go);else if(d.more)H$.more(d.more);else if('back'in d)up();else if(b.id=='next')goZone(Math.round(S.reg)%Z+1)});
};

/* ───────── 10. 시작 ───────── */
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg>';
const init=(el,hooks)=>{root=el;H$=hooks;H$.apps=[];
 root.innerHTML=`<canvas id="gl" aria-hidden="true"></canvas><canvas id="fx" aria-hidden="true"></canvas><div id="stage"><div id="reads" aria-hidden="true"><div class="read t" id="r-bus"></div><div class="read t" id="r-in"></div><div class="read t" id="r-out"></div></div>
  <section class="layer" id="home" aria-label="제주 전체 지도"><div id="pins"></div>${hooks.top}<h1 class="t" id="hello" aria-live="polite">어느 동네로 갈까요?</h1><div id="dock"><div id="none"></div><p id="key"><img src="${BASE}art/house1_s.webp${VER}" alt="">후기를 남기면 집이 한 채씩 늘어요</p>${hooks.dock}</div></section>
  <section class="layer" id="region" aria-label="지역"><div id="signs"></div><div id="zinfos"></div><div id="bar"><button type="button" class="pill" data-back>${CHEV}제주 전체</button><button type="button" class="pill" id="next"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg></button></div></section>
  <section class="layer" id="place" aria-label="동네"><div id="infos"></div><div id="pbar"><button type="button" class="pill" data-back>${CHEV}<span id="from"></span></button></div><nav id="ruler" aria-label="동네 고르기"></nav></section></div>
  <p id="mwait" role="status"><i></i>그림을 가져오고 있어요</p>`;
 $=s=>root.querySelector(s);stage=$('#stage');news=document.createElement('button');rBus=$('#r-bus');rIn=$('#r-in');rOut=$('#r-out');cx=$('#fx').getContext('2d');$('#home').style.visibility='visible';$('#home').classList.add('on');listen();startGL();size();
 new ResizeObserver(()=>{if(frozen&&!wide&&document.activeElement?.matches('input,textarea'))return;const s=H<720;size();if(s!=(H<720)&&H$.apps.length){build();size()}}).observe(root)};
let boot=null,opened=false;const start=()=>boot||(boot=(async()=>{booted=true;await lite();root.classList.add('ready');open()})());
/* 시작 화면이 걷힐 때 부른다: 섬이 다가오면서 앱이 통통 내려앉는다 (1초 안). 큰 그림은 그다음에 */
const enter=()=>{opened=true;open()},open=()=>{if(!opened||!TEX.j_home?.ok||open.on)return;open.on=1;hclock=0;if(S.tour>0)tl=gsap.to(S,{tour:0,duration:1,ease:'power3.out'});setTimeout(async()=>{await Promise.all([tex('j_home'),...LITE.map(sprite)]);preload()},900)};
const show=on=>{if(on==run)return;run=on;if(on){last=performance.now()/1000;size();requestAnimationFrame(frame)}};
return{init,start,enter,show,setApps,go:id=>go(APPS.findIndex(a=>a&&a.id==id)),goZone:n=>{const r=PAGES.findIndex(p=>p&&p.zone==n);if(r<0)return;if(lvl()==2){if(APPS[Math.round(S.pos)].z!=r)setTimeout(()=>goZone(r),still?60:1150);S.a=1;rise()}else goZone(r)},hop,to,level:lvl,arrive,house,freeze:b=>{frozen=b},skip,
 _:{S,go,goZone,clock:()=>clock,apps:()=>APPS,pages:()=>PAGES,tex:TEX,cam,toStage}};
})();
