import { MercatorProjector } from './projector.js';
import { hash } from './hash.js';
import { buildBorderIndex,realmBorders } from './realm-borders.js';

const $ = id => document.getElementById(id);
const svg = $('map');
const project = new MercatorProjector(6700, 11000, {west:-12,east:55,south:15,north:72});
const xy = coord => project.toScreen(...coord);
const [west,north] = xy([-12,72]), [east,south] = xy([55,15]);
const path = geo => project.shapeToSvgPath(geo, false);
const ns = svg.namespaceURI;
function element(tag, attrs) {
  const el=document.createElementNS(ns,tag);
  for(const [key,v] of Object.entries(attrs)) el.setAttribute(key,v);
  return el;
}
const palette = ['#bf7d4c','#859358','#6c9693','#a78abe','#c5654f','#b8963b','#5d88ab','#af765f','#839f76','#cf9657','#bb7784','#937d9f','#9e9c51'];
const special = new Map(Object.entries({
  'Roman Empire':'#cc6950','Western Roman Empire':'#c5664c','Eastern Roman Empire':'#9276ac',
  'Byzantine Empire':'#9576ab','Parthian Empire':'#8caa77','Sasanian Empire':'#669885',
  'Hunnic Empire':'#d6a442','Ottoman Empire':'#6a9f84','Achaemenid Empire':'#b58066',
  'Kingdom of Italy':'#c3a443','Kingdom of the Franks':'#688eab','Abbasid Caliphate':'#7c9c68',
  'French Third Republic':'#638db1','Austria-Hungary':'#b97858','German Empire':'#8e82a6',
  'Russian Empire':'#7c965e','Kingdom of Spain':'#c79246'
}));
export const colour = name => special.get(name) || palette[hash(name)%palette.length];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// Optional interior label placements. Use only when the current polygon contains the point.
const preferredAnchors=new Map(Object.entries({
  'Eastern Roman Empire':[33.1,39.2], 'Ottoman Empire':[33.1,39.2],
  'French Third Republic':[2.1,46.5], 'Russian Empire':[34,49],
  'Kingdom of Italy':[12.1,43.1], 'Austria-Hungary':[19.8,47.3]
}));
const seas=[
  [[17.4,34.7],'地 中 海','Mediterranean Sea',16],
  [[34.5,43.2],'黑 海','Black Sea',13],
  [[-5,47],'比斯开湾','Bay of Biscay',11],
  [[4,56.5],'北 海','North Sea',12],
  [[35.4,25],'红海','Red Sea',11]
];

export function initMap(base,region,choose) {
  const byKind=k=>base.features.filter(f=>f.properties.layer===k).map(f=>f.geometry);
  $('mask').setAttribute('d',path(region.geometry));
  $('outside').setAttribute('d','M-100000 -100000H100000V100000H-100000Z'+path(region.geometry));
  $('landShape').setAttribute('d',byKind('land').map(path).join(''));
  $('lakes').setAttribute('d',[...new Set(byKind('lakes').map(path))].join(''));
  const line = points => project.ringToSvgPath(points).slice(0,-1);
  $('rivers').setAttribute('d',byKind('rivers').map(g=>g.type==='LineString'?line(g.coordinates):g.coordinates.map(line).join('')).join(''));
  let grid='';
  for(let lon=-10;lon<=55;lon+=5) grid+=line([[lon,15],[lon,72]]);
  for(let lat=15;lat<=72;lat+=5) grid+=line([[-12,lat],[55,lat]]);
  $('grid').setAttribute('d',grid);
  for (const [k,v] of Object.entries({x:west,y:north,width:east-west,height:south-north})) $('terrain').setAttribute(k,v);
  const centre=xy([21.5,39.5]);
  let cam={x:centre[0],y:centre[1],k:1},view,items=[],lang='zh',selected=null;
  let overlay=null,marker=null,borderIndex;
  const save=()=>{try{localStorage.setItem('mna.view',JSON.stringify(cam));}catch{}};
  try {
    const v=JSON.parse(localStorage.getItem('mna.view'));
    if(v && [v.x,v.y,v.k].every(Number.isFinite)) cam=v;
  } catch {}
  const measure=document.createElement('canvas').getContext('2d');
  const widths=new Map();
  const obstacles=['legend','guide','tools','options','scale','credit'].map($);
  function labels(){
    const {x,y,s}=view;
    const group=$('labels'),pin=$('marker');
    const frame=svg.getBoundingClientRect();
    const {width,height}=frame;
    const font=getComputedStyle(group).fontFamily;
    const used=[];
    for(const el of obstacles){
      const r=el.getBoundingClientRect();
      if(r.width&&r.height&&r.left<frame.right&&r.right>frame.left&&r.top<frame.bottom&&r.bottom>frame.top)
        used.push([r.left-frame.left-4,r.top-frame.top-4,r.right-frame.left+4,r.bottom-frame.top+4]);
    }
    const fits=([l,t,r,b])=>l>=3&&r<=width-3&&t>=3&&b<=height-3&&
      !used.some(([x1,y1,x2,y2])=>l<x2&&r>x1&&t<y2&&b>y1);
    function halfWidth(text,size,sea=false){
      const key=[text,size,sea].join('|');
      if(!widths.has(key)){
        if(widths.size>4000)widths.clear();
        measure.font=(sea?'italic ':'bold ')+size+'px '+font;
        const tracking=(sea?2:1)*Array.from(text).length;
        widths.set(key,(measure.measureText(text).width+tracking)/2+4);
      }
      return widths.get(key);
    }
    group.replaceChildren();pin.replaceChildren();
    if(marker){
      const [px,py]=xy(marker.xy);
      const a=(px-x)/s,b=(py-y)/s;
      const g=element('g',{transform:'translate('+px+' '+py+') scale('+s+')'});
      g.append(element('circle',{r:11,fill:'#fff5cf80',stroke:'#792f1c','stroke-width':1}),
        element('circle',{r:6,fill:'#973a22',stroke:'#fff5cf','stroke-width':2}));
      pin.append(g);
      used.push([a-14,b-14,a+14,b+14]);
      if(marker.label&&a>=0&&a<=width&&b>=0&&b<=height){
        const half=halfWidth(marker.label,14);
        const mid=clamp(a,half+4,width-half-4);
        for(const dy of [-20,33]){
          const box=[mid-half,b+dy-16,mid+half,b+dy+5];
          if(!fits(box))continue;
          const name=element('text',{x:mid-a,y:dy,'text-anchor':'middle'});
          name.textContent=marker.label;
          g.append(name);used.push(box);break;
        }
      }
    }
    const draw=(coord,text,size,kind='')=>{
      const [px,py]=xy(coord);
      const a=(px-x)/s,b=(py-y)/s;
      if(a<0||a>width||b<0||b>height)return;
      const half=halfWidth(text,size,kind==='sea');
      const box=[a-half,b-size*.77,a+half,b+size*.77];
      if(!fits(box))return;
      const label=element('text',{x:px,y:py,class:kind,transform:'translate('+px+' '+py+') scale('+s+') translate('+(-px)+' '+(-py)+')'});
      label.style.fontSize=size+'px';
      label.textContent=text;
      group.append(label);
      used.push(box);
    };
    if (!$('borders').style.display) {
      const counties=overlay&&cam.k>=4&&overlay.showCounties;
      const candidates=overlay&&!counties?overlay.labels:items;
      const target=overlay&&!counties?overlay.group:selected;
      const chosen=candidates.find(item=>item.properties.polity_id===target);
      const place=item=>{
        if(item.aggregate)return;
        const p=item.properties;
        const radius=Math.sqrt(p.area_km2)/s;
        if(radius<22&&item!==chosen)return;
        const priority=!overlay&&preferredAnchors.get(item.name);
        const anchor=priority&&MercatorProjector.pointInShape(...priority,item.geometry)?priority:p.anchor;
        draw(anchor,item.label,Math.round(clamp(11+radius/37,12,23)),
          item===chosen?'selectedLabel':radius>130?'primary':'');
      };
      if(chosen)place(chosen);
      for(const item of candidates)if(item!==chosen)place(item);
    }
    if(cam.k>.75)for(const [point,zh,en,size] of seas)draw(point,lang==='zh'?zh:en,size,'sea');
  }
  // One paint server per visible upper title. The pale base stays visible
  // under the stripes even when the county is highlighted or selected.
  const shades=new Map();
  const stripeScale=()=>Math.min(1.2,Math.max(.7,.72*cam.k**.25))*(view?.s||1);
  function sizeStripe(pattern){
    pattern.setAttribute('patternTransform','rotate(38) scale('+stripeScale()+')');
  }
  function upperPaint(key,color){
    if(!shades.has(key)){
      const pattern=element('pattern',{id:'upper-'+key,width:8,height:8,patternUnits:'userSpaceOnUse'});
      pattern.append(element('rect',{width:8,height:8,fill:color,opacity:.52}),
        element('rect',{x:3,width:2,height:8,fill:color,opacity:.94}));
      sizeStripe(pattern);
      $('upperPatterns').append(pattern);
      shades.set(key,pattern);
    }
    return 'url(#'+shades.get(key).id+')';
  }
  function update() {
    const {width,height}=svg.getBoundingClientRect();
    if(!width||!height)return;
    const baseScale=Math.max((east-west)/width,3100/height);
    const fit=Math.max((east-west)/width,(south-north)/height);
    cam.k=clamp(cam.k,baseScale/fit,20);
    const s=baseScale/cam.k,w=s*width,h=s*height;
    // Allow a narrow margin past the projection limit for a pin near the
    // edge. Otherwise the clamp can put it behind the toolbar or credit.
    const [px,py]=marker?xy(marker.xy):[];
    const center=(v,a,b,d,p,before,after)=>{
      if(p!==undefined){
        a=Math.min(a,p-Math.min(before*s,d*.35));
        b=Math.max(b,p+Math.min(after*s,d*.35));
      }
      return d>=b-a?(a+b)/2:clamp(v,a+d/2,b-d/2);
    };
    cam.x=center(cam.x,west,east,w,px,76,18);
    cam.y=center(cam.y,north,south,h,py,68,$('credit').offsetHeight+28);
    const x=cam.x-w/2, y=cam.y-h/2;
    const resized=view?.s!==s;
    view={x,y,w,h,s};
    if(resized)for(const pattern of shades.values())sizeStripe(pattern);
    svg.dataset.zoom=cam.k>=3?'near':cam.k<=1.15?'wide':'mid';
    svg.setAttribute('viewBox',[x,y,w,h].join(' '));
    const km=project.greatCircleKm(project.toGeo(cam.x,cam.y),project.toGeo(cam.x+s*80,cam.y));
    const distance=[1,2,5,10,20,50,100,200,500,1000,2000,5000].filter(d=>d<km*1.32).at(-1)||1;
    $('bar').style.width=80*distance/km+'px';
    $('bar').textContent=distance+' km';
    labels();
  }
  function zoom(multiplier,a=.5,b=.5){
    const before=cam.k;
    cam.k=clamp(cam.k*multiplier,.01,20);
    cam.x+=(a-.5)*view.w*(1-before/cam.k);
    cam.y+=(b-.5)*view.h*(1-before/cam.k);
    update(); save();
  }
  const pointers=new Map();
  let moved=false,origin,previousDistance;
  function distance(){
    const [a,b]=[...pointers.values()];
    return Math.hypot(a[0]-b[0],a[1]-b[1]);
  }
  svg.onwheel=e=>{
    e.preventDefault();
    const r=svg.getBoundingClientRect();
    zoom(Math.exp(-clamp(e.deltaY,-250,250)*.0016),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  };
  svg.onpointerdown=e=>{
    if(e.button!==0)return;
    const point=[e.clientX,e.clientY];
    pointers.set(e.pointerId,point);
    svg.setPointerCapture(e.pointerId);
    if(pointers.size===1){moved=false;origin=point;}
    if(pointers.size===2){moved=true;previousDistance=distance();}
    $('tip').hidden=true;
  };
  svg.onpointermove=e=>{
    const old=pointers.get(e.pointerId);
    if(!old){
      const id=e.target.dataset.id;
      const target=items.find(i=>i.id===id);
      const tip=$('tip');
      tip.hidden=!target;
      if(target){
        const fringe=e.target.classList.contains('coastal')?(lang==='zh'?'海岸推测 · ':'Coastal estimate · '):'';
        const change=overlay?.delta?.get(id);
        tip.textContent=fringe+(target.tip||target.label)+(change?' · '+overlay.describeChange(change):'');
        tip.style.left=Math.max(4,Math.min(e.clientX-svg.getBoundingClientRect().left+14,svg.clientWidth-tip.offsetWidth-6))+'px';
        const y=e.clientY-svg.getBoundingClientRect().top;
        tip.style.top=Math.max(4,Math.min(y>tip.offsetHeight+12?y-tip.offsetHeight-8:y+14,svg.clientHeight-tip.offsetHeight-4))+'px';
      }
      return;
    }
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===2) {
      const d=distance();zoom(d/Math.max(previousDistance,1));previousDistance=d;return;
    }
    moved ||= Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>4;
    if(moved){
      svg.classList.add('drag');
      cam.x-=(e.clientX-old[0])*view.s;
      cam.y-=(e.clientY-old[1])*view.s;
      update();
    }
  };
  svg.onpointerleave=()=>{$('tip').hidden=true;};
  svg.onpointerup=svg.onpointercancel=e=>{
    if(!pointers.delete(e.pointerId))return;
    svg.classList.remove('drag');
    save();
    if(moved||e.type==='pointercancel')return;
    const el=document.elementFromPoint(e.clientX,e.clientY);
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const point=project.toGeo(p.x,p.y);
    choose(el?.dataset.id||null,false,MercatorProjector.pointInShape(...point,region.geometry)?point:null);
  };
  $('plus').onclick=()=>zoom(1.45);
  $('minus').onclick=()=>zoom(1/1.45);
  $('home').onclick=()=>{cam={x:centre[0],y:centre[1],k:1};update();save();};
  $('all').onclick=()=>{cam.k=0;update();save();$('layers').click();};
  function syncFrontiers(){
    const show=!$('frontierOption').hidden&&!$('borders').style.display&&!$('frontiers').style.display;
    svg.toggleAttribute('data-realms',show);
  }
  for(const box of document.querySelectorAll('[data-layer]'))box.onchange=()=>{
    $(box.dataset.layer).style.display=box.checked?'':'none';
    syncFrontiers();labels();
  };
  new ResizeObserver(update).observe(svg);
  const relabel=new ResizeObserver(()=>{if(view)labels();});
  for(const el of obstacles)relabel.observe(el);
  update();
  // Only retain the last frame. A long journey through the timeline must
  // not keep a DOM tree for every polity that has ever been visible.
  let visible=new Map(),order=[],frontierPath='';
  return function render(features,language,selection,frame=null,focus=false,location=null){
    marker=location;
    items=features;lang=language;selected=selection;overlay=frame;
    $('tip').hidden=true;
    const layer=$('borders');
    const next=new Map(),nodes=[],fringes=[];
    let current=null;
    const clips=new Map(),activeShades=new Set();
    for(const f of items){
      const c=f.color||colour(f.name);
      const linked=frame&&frame.group!=='none'&&frame.group===f.key;
      if(f.style==='upper')activeShades.add(f.key);
      const fill=f.style==='upper'?upperPaint(f.key,c):f.style==='disputed'?'url(#conflictHatch)':
        f.reading?.kind==='unknown'?'#d5c8ae':f.style==='unresolved'||f.style==='historical'?'url(#hatch)':c;
      const chosen=f.properties.polity_id===selection;
      const cls=(f.aggregate?'aggregate ':'')+(f.reading?.kind==='unknown'?'neutral ':'')+(f.style||'')+' '+(linked?'linked ':'')+(chosen?'chosen':'');
      let entry=visible.get(f.id);
      if(!entry||entry.geometry!==f.geometry){
        const node=element('path',{d:path(f.geometry),fill,stroke:c,'data-id':f.id,'fill-rule':'evenodd',class:cls});
        entry={geometry:f.geometry,node,fill,c,cls};
      }else{
        if(entry.fill!==fill)entry.node.setAttribute('fill',entry.fill=fill);
        if(entry.c!==c)entry.node.setAttribute('stroke',entry.c=c);
        if(entry.cls!==cls)entry.node.setAttribute('class',entry.cls=cls);
      }
      next.set(f.id,entry);
      let node=entry.node;
      if(frame?.coast&&f.coast){
        fringes.push(element('path',{d:path(f.coast),fill,stroke:c,'fill-rule':'evenodd','data-id':f.id,class:'coastal'}));
      }
      if(f.sourceShape){
        const d=path(f.geometry);
        const id='comparison-'+f.key;
        if(!clips.has(id)){
          const clip=element('clipPath',{id});
          clip.append(element('path',{d:path(f.sourceShape),'clip-rule':'evenodd'}));
          clips.set(id,clip);
        }
        const group=element('g',{class:'comparison'});
        group.append(node);
        for(const overlayFill of [c,'url(#sourceStripe)']){
          group.append(element('path',{d,fill:overlayFill,'fill-rule':'evenodd',
            'clip-path':'url(#'+id+')',class:'intersection','pointer-events':'none'}));
        }
        node=group;
      }
      if(chosen&&!current)current=node;
      else nodes.push(node);
    }
    if(current)nodes.push(current);
    visible=next;
    for(const [key,pattern] of shades)if(!activeShades.has(key)){
      pattern.remove();
      shades.delete(key);
    }
    if(clips.size||$('sourceClips').firstChild)$('sourceClips').replaceChildren(...clips.values());
    const emphasize=!!frame?.realms&&!frame.delta;
    $('frontierOption').hidden=!emphasize;
    syncFrontiers();
    if(emphasize)borderIndex??=buildBorderIndex(items,xy);
    const outline=emphasize?realmBorders(borderIndex,items,selection):'';
    if(outline!==frontierPath)$('frontiers').setAttribute('d',frontierPath=outline);
    if(frame?.delta){
      // Separate, non-interactive strokes preserve the original map hit targets.
      const diff=element('g',{class:'eventDelta','pointer-events':'none'});
      for(const f of items){
        const change=frame.delta.get(f.id);
        if(!change)continue;
        const d=path(f.geometry);
        diff.append(element('path',{d,class:'halo'}),element('path',{d,class:change.type,'data-change':f.id}));
      }
      nodes.push(diff);
    }
    const ordered=fringes.concat(nodes);
    if(ordered.length!==order.length||ordered.some((node,i)=>node!==order[i])){
      layer.replaceChildren(...ordered);
      order=ordered;
    }
    if(focus&&(current||Array.isArray(focus))){
      const f=items.find(e=>e.properties.polity_id===selection);
      const [x,y]=xy(Array.isArray(focus)?focus:f.properties.anchor);
      cam.x=x;cam.y=y;cam.k=Array.isArray(focus)?3.8:Math.max(cam.k,2.35);
      if(matchMedia('(max-width:510px) and (max-height:510px)').matches&&$('guideBody').offsetHeight){
        // Very short phones still use a floating drawer.
        const scale=Math.max((east-west)/svg.clientWidth,3100/svg.clientHeight)/cam.k;
        cam.y-=svg.clientHeight*.22*scale;
      }
      update();save();return;
    }
    // A newly docked pane changes the map rectangle after a direct tap.
    // Keep that point in view without changing the user's zoom level.
    if(location&&view&&(Math.abs(view.w/view.s-svg.clientWidth)>1||Math.abs(view.h/view.s-svg.clientHeight)>1)){
      [cam.x,cam.y]=xy(location.xy);
      update();save();return;
    }
    labels();
  };
}
