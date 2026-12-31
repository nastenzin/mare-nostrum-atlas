import {localGrid,polygons} from './registration.js';

const svgElement=(tag,attrs,text)=>{
  const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
  if(text)element.textContent=text;
  return element;
};
export const km=d=>d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km';

export function siteReason(info,t){
  return {
    water:t('今地坐标在底图陆地之外','Point outside the atlas land mask'),
    adjacent:t('今地坐标落在另一伯爵领','Point in a different county'),
    fringe:t('今地坐标仅落在海岸补边内','Point in the optional coastal strip'),
    gap:t('今地坐标在陆地上的配准空白处','Point in a gap on mapped land')
  }[info.reason];
}

// A local detail independent of the main map zoom. Only registered outlines
// are shaded. The scale is based on the same local metric as the distance.
function inset(xy,info,t){
  const {project}=localGrid(xy);
  const [dx,dy]=project(info.sample);
  const scale=Math.min(172/(Math.abs(dx)||1e-6),62/(Math.abs(dy)||1e-6));
  const position=([x,y])=>[130+(x-dx/2)*scale,55-(y-dy/2)*scale];
  const point=coord=>position(project(coord));
  const path=g=>polygons(g).flat().map(r=>'M'+r.map(coord=>point(coord).map(v=>v.toFixed(2)).join(',')).join('L')+'Z').join('');
  const svg=svgElement('svg',{viewBox:'0 0 260 110',class:'registrationMap',role:'img',
    'aria-label':t('局部图，红点为今地，绿点在关联伯爵领内。','Close-up. Red marks the modern site and green the point inside the linked county.')});
  const add=(tag,attrs,text)=>svg.append(svgElement(tag,attrs,text));
  if(info.other)add('path',{d:path(info.other),fill:'#dec6a0','fill-rule':'evenodd'});
  add('path',{d:path(info.geometry),fill:'#aec9af',stroke:'#426756','stroke-width':1.2,'fill-rule':'evenodd'});
  const [x1,y1]=point(xy),[x2,y2]=point(info.sample);
  add('line',{x1,y1,x2,y2,stroke:'#fff9e8','stroke-width':4});
  add('line',{x1,y1,x2,y2,stroke:'#513d2b','stroke-width':1.5,'stroke-dasharray':'4 2'});
  for(const [cx,cy,fill] of [[x1,y1,'#a23920'],[x2,y2,'#165946']]){
    add('circle',{cx,cy,r:6,fill,stroke:'#fff9eb','stroke-width':2});
  }
  const step=[10,5,2,1,.5,.25,.1,.05,.02,.01].find(n=>scale*n<=48)??.01;
  add('path',{d:'M10 98v4h'+scale*step+'v-4',fill:'none',stroke:'#293f36','stroke-width':1.5});
  add('text',{x:10,y:94},km(step));
  add('path',{d:'M243 22l4 -13 4 13-4 -3Z',fill:'#293f36'});
  add('text',{x:247,y:35,'text-anchor':'middle'},'N');
  return svg;
}

export function siteCard(original,info,using,{node,button,t,select,countyName,readings,year}){
  const box=node('section','','siteCheck');
  box.append(node('strong',t('位置核对','Location check')));
  const reason=siteReason(info,t)+(info.reason==='adjacent'?' · '+countyName(info.hits[0]):'');
  box.append(node('p',reason+t('。距',' · ')+countyName(info.linked)+t('轮廓约 ',' boundary · ')+km(info.distance)+t('。','')));
  if(info.sample){
    const tabs=node('div','','siteTabs');
    for(const [value,text] of [[false,t('今地','Modern site')],[true,t('领地内参照','Inside county')]]){
      const btn=button(text,'',()=>select(value));
      if(readings)btn.append(node('small',readings[Number(value)]));
      btn.dataset.site=value?'county':'city';
      btn.setAttribute('aria-pressed',String(using===value));
      tabs.append(btn);
    }
    box.append(inset(original.xy,info,t));
    if(readings)box.append(node('p',year+t(' 年传统地图 · 两点读数不同',' · Historical map readings differ'),'siteDifference'));
    box.append(tabs,
      node('p',t('两点相距约 ','Points about ')+km(info.sampleDistance)+
      t('。绿色区域为关联领地。切换只改变查询点，领主按原关联显示。',' apart. Green shows the linked county. Switching changes only the point query.')));
  }
  return box;
}
