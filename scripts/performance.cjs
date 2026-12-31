// Compare identical workloads on the same machine. Timing is descriptive, never a CI threshold.
const {chromium}=require('playwright');
const {existsSync}=require('node:fs');
const assert=require('node:assert/strict');

const server=process.env.ATLAS_URL||'http://127.0.0.1:8080/';
const channel=process.env.BROWSER_CHANNEL||'chrome';
const runs=Number(process.env.ATLAS_RUNS||3);
const withCK=!process.env.SKIP_CK3 && existsSync('.local-ck3/atlas.json.gz');

function stats(samples){
  const sorted=samples.slice().sort((a,b)=>a-b);
  const percentile=p=>+sorted[Math.ceil(sorted.length*p)-1].toFixed(1);
  return {median:percentile(.5),p95:percentile(.95),n:samples.length};
}

async function sample(browser,ck){
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  try{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await page.addInitScript(ck=>{
      const check=()=>{
        const message=document.getElementById('message');
        if(message?.hidden&&document.body.classList.contains('ck')===ck&&
           document.querySelector('#borders path[data-id]')){
          requestAnimationFrame(()=>{window.atlasReady=performance.now()});
        }else requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    },ck);
    await page.goto(new URL(ck?'?mode=ck3&date=1066-09-15':'?y=1066',server).href);
    await page.waitForFunction(()=>window.atlasReady||!document.getElementById('ckError')?.hidden);
    assert.deepEqual(errors,[]);
    const data=await page.evaluate(async()=>{
      const el=id=>document.getElementById(id);
      const tick=()=>new Promise(done=>requestAnimationFrame(()=>done()));
      const paths=()=>[...document.querySelectorAll('#borders path[data-id]')];
      const result={ready:window.atlasReady,year:[],settled:[],zoom:[],reused:[],counts:[]};
      for(let i=0;i<12;i++){
        const old=new Set(paths());
        await tick();
        const start=performance.now();
        el('next').click();
        result.year.push(performance.now()-start);
        await tick();await tick();
        result.settled.push(performance.now()-start);
        const current=paths();
        result.reused.push(current.filter(node=>old.has(node)).length);
        result.counts.push(current.length);
        if(Number(el('year').value)!==1067+i)throw Error('Year skipped');
      }
      for(let i=0;i<12;i++){
        await tick();
        const start=performance.now();
        el(i%2?'minus':'plus').click();
        result.zoom.push(performance.now()-start);
        await tick();
      }
      // Include the cost deferred from date changes to the first real query.
      const input=el('search');
      input.value=document.body.classList.contains('ck')?'c_middlesex':'England';
      for(const key of ['firstFilter','repeatFilter']){
        await tick();
        const start=performance.now();
        input.dispatchEvent(new Event('input',{bubbles:true}));
        result[key]=performance.now()-start;
        if(!document.querySelector('#items .row'))throw Error('No results for '+input.value);
      }
      return result;
    });
    assert.deepEqual(errors,[]);
    assert.ok(data.ready>0&&data.counts.every(count=>count>0));
    return data;
  }finally{await page.close()}
}

(async()=>{
  assert.ok(Number.isInteger(runs)&&runs>0&&runs<=20);
  const browser=await chromium.launch({channel,headless:true});
  try{
    const report={channel,version:browser.version(),runs,unit:'ms'};
    for(const ck of withCK?[false,true]:[false]){
      const samples=[];
      for(let i=0;i<runs;i++)samples.push(await sample(browser,ck));
      const metrics=key=>stats(samples.flatMap(s=>s[key]));
      report[ck?'ck3':'traditional']={
        ready:metrics('ready'),nextYear:metrics('year'),twoFrames:metrics('settled'),zoom:metrics('zoom'),
        firstFilter:metrics('firstFilter'),repeatFilter:metrics('repeatFilter'),
        reusedPaths:metrics('reused').median,totalPaths:metrics('counts').median
      };
    }
    console.log(JSON.stringify(report,null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
