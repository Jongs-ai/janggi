// 끝난 대국의 기보 화면 캡처에서 기물 위치 읽기. 그림은 이 기기 안에서만 처리하고 어디에도 보내지 않아요.
(function(root){
const G=8;// 글자를 G×G 칸으로 나눠 먹 농도(0~9)로 견줌
let SIG=null;
const MAX={k:1,r:2,c:2,n:2,b:2,a:2,p:5};
const lum=(d,k)=>(d[k]*3+d[k+1]*6+d[k+2])/10;
const isWood=(r,g,b)=>r>140&&r-b>45&&r-g>8&&r-g<75&&g-b>25;
// 가로로 꽉 찬 나무색 정사각형 찾기
function findBoard(im){const{width:W,height:H,data:d}=im;const rows=[];
  for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x+=3){const k=(y*W+x)*4;if(isWood(d[k],d[k+1],d[k+2]))n++}rows.push(n*3)}
  let best=null,s=-1,gap=0;const lim=W*.3;
  for(let y=0;y<=H;y++){if(y<H&&rows[y]>lim){if(s<0)s=y;gap=0}else if(s>=0&&(++gap>W*.02||y===H)){const e=y-gap;if(!best||e-s>best[1]-best[0])best=[s,e];s=-1;gap=0}}
  if(!best)return null;const[y0,y1]=best;let x0=-1,x1=-1;
  for(let x=0;x<W;x++){let n=0;for(let y=y0;y<=y1;y+=3){const k=(y*W+x)*4;if(isWood(d[k],d[k+1],d[k+2]))n+=3}if(n>(y1-y0)*.3){if(x0<0)x0=x;x1=x}}
  const w=x1-x0+1,h=y1-y0+1;if(x0<0||w<W*.6||h/w<.9||h/w>1.12)return null;return{x:x0,y:y0,w,h}}
// 판 바로 아래에 기보 넘기기 단추 여섯 개가 있는 화면만 받음
function isReplay(im,B){const{width:W,height:H,data:d}=im;let hit=0;
  for(const f of[.064,.168,.273,.728,.833,.937]){const cx=B.x+f*B.w,cy=B.y+B.h+.054*B.w,R=.03*B.w;let lo=255,light=0,n=0;
    for(let y=cy-R;y<=cy+R;y++)for(let x=cx-R;x<=cx+R;x++){const X=Math.round(x),Y=Math.round(y);if(X<0||X>=W||Y<0||Y>=H)continue;const k=(Y*W+X)*4,l=lum(d,k);n++;if(l<lo)lo=l;if(l>225&&Math.abs(d[k]-d[k+2])<14)light++}
    if(n&&lo<175&&light/n>.55)hit++}
  return hit>=5}
function cell(im,cx,cy,U){const{width:W,height:H,data:d}=im,R=Math.round(U*.047);let red=0,blue=0,gray=0,n=0;const ink=[];
  let gx0=1e9,gx1=-1;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const X=Math.round(cx)+x,Y=Math.round(cy)+y;if(X<0||X>=W||Y<0||Y>=H)continue;const k=(Y*W+X)*4,r=d[k],g=d[k+1],b=d[k+2];n++;
    if(b>r+35&&b>g+22){blue++;ink.push([x,y,1])}else if(r>g+65&&r>b+65){red++;ink.push([x,y,0])}
    else if(r>165&&Math.max(r,g,b)-Math.min(r,g,b)<24){gray++;if(Math.abs(y)<R*.3){if(x<gx0)gx0=x;if(x>gx1)gx1=x}}}
  if(gray/n<.12||(red+blue)/n<.03)return null;
  return{han:red>blue,size:(gx1-gx0+1)/U,ink:ink.filter(p=>p[2]===(red>blue?0:1))}}
function sig(ink){const xs=ink.map(p=>p[0]).sort((a,b)=>a-b),ys=ink.map(p=>p[1]).sort((a,b)=>a-b),q=(a,f)=>a[Math.min(a.length-1,Math.floor(a.length*f))];
  const x0=q(xs,.01),x1=q(xs,.99)+1,y0=q(ys,.01),y1=q(ys,.99)+1,w=x1-x0,h=y1-y0;const v=new Float64Array(G*G);
  for(const[x,y]of ink){const fx=(x+.5-x0)/w*G-.5,fy=(y+.5-y0)/h*G-.5,ix=Math.floor(fx),iy=Math.floor(fy);
    for(const[a,b,t]of[[ix,iy,(1-fx+ix)*(1-fy+iy)],[ix+1,iy,(fx-ix)*(1-fy+iy)],[ix,iy+1,(1-fx+ix)*(fy-iy)],[ix+1,iy+1,(fx-ix)*(fy-iy)]])if(a>=0&&b>=0&&a<G&&b<G)v[b*G+a]+=t}
  const full=w*h/G/G;return Array.from(v,t=>Math.min(9,Math.round(t/full*9)))}
function dist(a,s){let ma=0,mb=0;const n=a.length;for(let i=0;i<n;i++){ma+=a[i];mb+=+s[i]}ma/=n;mb/=n;let ab=0,aa=0,bb=0;for(let i=0;i<n;i++){const x=a[i]-ma,y=+s[i]-mb;ab+=x*y;aa+=x*x;bb+=y*y}return 1-ab/Math.sqrt(aa*bb||1)}
function classify(c){const v=sig(c.ink);const out=[];
  for(const[t,s]of Object.entries(SIG)){if((t===t.toLowerCase())!==c.han)continue;const l=t.toLowerCase(),want=l==='k'?.085:l==='a'||l==='p'?.055:.075;
    out.push([t,dist(v,s)+Math.min(.5,Math.abs(c.size-want)*14)])}
  out.sort((a,b)=>a[1]-b[1]);return{t:out[0][0],d:out[0][1],m:out[1][1]-out[0][1]}}
function glow(im,cx,cy,U){const{width:W,height:H,data:d}=im;let n=0,t=0;const R=U*.056;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const X=Math.round(cx+x),Y=Math.round(cy+y);if(X<0||X>=W||Y<0||Y>=H)continue;const k=(Y*W+X)*4;t++;if(d[k]>232&&d[k+1]>218&&d[k+2]>125&&d[k+2]<215&&d[k]-d[k+2]>35)n++}return n/t}
function cells(im,B){const out=[];for(let r=0;r<10;r++)for(let c=0;c<9;c++){const x=B.x+B.w*(.0533+.1116*c),y=B.y+B.h*(.0502+.0999*r);const q=cell(im,x,y,B.w);if(q)out.push(Object.assign(q,{r,c,g:glow(im,x,y,B.w)}))}return out}
// 돌려주는 값: {err} 또는 {fen, turn:'w'|'b', sure, bot:'초'|'한', low:[칸]}
function read(im){const B=findBoard(im);if(!B)return{err:'board'};if(!isReplay(im,B))return{err:'screen'};
  const P=cells(im,B);for(const p of P)Object.assign(p,classify(p));
  if(P.length<2)return{err:'board'};
  const kh=P.filter(p=>p.t==='k'),kc=P.filter(p=>p.t==='K');
  const hanBottom=kh.length&&kc.length?kh[0].r>kc[0].r:kh.length?kh[0].r>4:kc.length?kc[0].r<5:true;
  const b={},low=[],cnt={};
  for(const p of P){const c=hanBottom?8-p.c:p.c,r=hanBottom?9-p.r:p.r,sq='abcdefghi'[c]+(10-r);p.sq=sq;b[sq]=p.t;(cnt[p.t]=cnt[p.t]||[]).push(p);if(p.d>.3||p.m<.12)low.push(sq)}
  for(const[t,a]of Object.entries(cnt))if(a.length>MAX[t.toLowerCase()])for(const p of a)if(!low.includes(p.sq))low.push(p.sq);
  const gl=P.slice().sort((x,y)=>y.g-x.g);const sure=gl[0].g>.1&&gl[0].g>2*gl[1].g;
  return{b,turn:sure&&!gl[0].han?'b':'w',sure,bot:hanBottom?'한':'초',low}}
const use=o=>{if(!o||Object.keys(o).length!==14||Object.values(o).some(v=>!/^\d{64}$/.test(v)))throw new Error('sig');SIG=o};
const api={read,use,ready:()=>!!SIG,findBoard,cells,sig,classify,isReplay};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CAP=api;
})(typeof self!=='undefined'?self:this);
