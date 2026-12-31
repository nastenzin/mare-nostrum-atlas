// Verify visible output and path identity, independent of the machine's speed.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {gunzipSync}=require('node:zlib');
const {existsSync}=require('node:fs');
const base=process.env.ATLAS_URL||'http://127.0.0.1:8080/';
const channel=process.env.BROWSER_CHANNEL||'chrome';
const local=!process.env.SKIP_CK3&&existsSync('.local-ck3/atlas.json.gz');

(async()=>{
  const browser=await chromium.launch({channel,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    let localRequests=0;
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().endsWith('/local/atlas.json.gz'))localRequests++});
    const $=s=>page.locator(s);
    async function open(query){
      await page.goto(new URL(query,base).href);
      await $('#message').waitFor({state:'hidden',timeout:20000});
      await $('#borders path[data-id]').first().waitFor({state:'attached'});
    }
    async function mark(){
      await page.evaluate(()=>{
        window.paths=()=>[...document.querySelectorAll('#borders path[data-id]:not(.coastal)')];
        window.content=()=>['borders','sourceClips','frontiers'].map(id=>document.getElementById(id).outerHTML).join('');
        window.prior=new Map(paths().map(p=>[p.dataset.id,p]));
        window.original=content();
      });
    }
    async function retained(all){
      const [same,total]=await page.evaluate(()=>{
        const nodes=paths();
        return [nodes.filter(p=>prior.get(p.dataset.id)===p).length,nodes.length];
      });
      assert.ok(same>0);
      if(all)assert.equal(same,total);
    }
    const restored=async()=>assert.ok(await page.evaluate(()=>original===content()),'Map differs after round trip');
    await open('?y=1066');
    await mark();
    await $('#next').click();
    await retained(false);
    await $('#prev').click();
    await restored();
    assert.equal(localRequests,0);
    assert.ok(await $('#upperOption').isHidden());

    // Static hosts can deliver the .gz resource already decoded. Emulate that
    // response and a missing optional file even when running in a local checkout.
    const history='**/data/history.geojson.gz',cache='**/local/atlas.json.gz';
    await page.route(history,async route=>{
      const bytes=await (await route.fetch()).body();
      await route.fulfill({contentType:'application/json',body:bytes[0]===31?gunzipSync(bytes):bytes});
    });
    await page.route(cache,route=>route.fulfill({status:404,body:''}));
    await open('?mode=ck3&date=0945-01-01');
    await $('#ckError').waitFor();
    assert.equal(localRequests,1);
    assert.equal(await $('#year').inputValue(),'945');
    assert.equal(await $('#traditional').getAttribute('aria-pressed'),'true');
    assert.equal(new URL(page.url()).searchParams.get('y'),'945');
    await $('#next').click();
    assert.equal(await $('#year').inputValue(),'946');
    await page.unroute(history);
    await page.unroute(cache);

    if(local){
      await open('?mode=ck3&date=1066-09-15&county=c_middlesex');
      await $('body.ck').waitFor();
      assert.equal(localRequests,2);
      await mark();
      await $('#next').click();
      await retained(true);
      await $('#prev').click();
      await restored();
      assert.equal(await $('#borders .chosen').getAttribute('data-id'),'c_middlesex');
      await $('#detail > button').click();
      await mark();
      const matches=async query=>{
        await $('#search').fill(query);
        return $('#items .ckName').evaluateAll(names=>names.map(n=>n.firstChild.textContent));
      };
      const [county]=await matches('c_middlesex');
      assert.ok(county&&(await matches('Harold Godwinson')).includes(county));
      await $('#landmark').selectOption('10661014');
      assert.ok(!(await matches('Harold Godwinson')).includes(county));
      assert.ok((await matches('William of Normandy')).includes(county));
      await retained(true);
      await $('#shortcuts button:nth-child(2)').click();
      await restored();
      await open('?mode=ck3&date=0945-01-01&county=c_essex&layer=history');
      await $('body.ck').waitFor();
      assert.ok(await $('#sourceClips clipPath').count()>0);
      await mark();
      await $('#lens').selectOption('county');
      await retained(true);
      assert.equal(await $('#sourceClips *,#borders .comparison,#borders .intersection').count(),0);
      await $('#lens').selectOption('history');
      await restored();
      await $('#layers').click();
      await $('#coastFit').check();
      assert.ok(await $('#borders .coastal').count()>0);
      await $('#coastFit').uncheck();
      await restored();
      await $('#layers').click();
      await $('#traditional').click();
      assert.equal(await $('#borders .chosen,#borders .linked,#borders .comparison,#sourceClips *').count(),0);

      await open('?mode=ck3&date=0945-01-01');
      await $('body.ck').waitFor();
      const stats=()=>$('#reviewFilters b').evaluateAll(nodes=>nodes.map(el=>Number(el.textContent)));
      assert.deepEqual(await stats(),[435,374,12,675]);
      assert.equal(await $('#borders .upper').count(),374);
      assert.equal(await $('#borders .neutral').count(),675);
      assert.equal(await $('#borders .disputed').count(),12);
      const frontier=await $('#frontiers').getAttribute('d');
      const patterns=async()=>assert.ok(await page.evaluate(()=>{
        const used=new Set();
        for(const p of document.querySelectorAll('#borders path.upper')){
          const id=p.getAttribute('fill').slice(5,-1),pattern=document.getElementById(id);
          if(!pattern||pattern.firstElementChild.getAttribute('fill')!==p.getAttribute('stroke'))return false;
          used.add(id);
        }
        return used.size>0&&used.size===document.querySelectorAll('#upperPatterns pattern').length;
      }));
      await patterns();
      await mark();
      await $('#layers').click();
      await $('#upperRealm').uncheck();
      assert.equal(await $('#frontiers').getAttribute('d'),frontier);
      assert.equal(await $('#upperPatterns *,#borders .upper,#borders .disputed').count(),0);
      assert.equal(await $('#borders .unresolved').count(),1061);
      assert.ok(await $('#reviewFilters').isHidden());
      assert.equal(new URL(page.url()).searchParams.get('upper'),'0');
      await retained(true);
      await $('#upperRealm').check();
      await $('#layers').click();
      await restored();
      await patterns();
      await $('[data-review=upper]').click();
      assert.equal(await $('#items .row').count(),374);
      await $('#search').fill('c_aargau');
      await $('#items .row').first().click();
      assert.match(await $('.upperCard').innerText(),/王国[^]*继任者未确认/);
      await $('.upperCard summary').click();
      assert.match(await $('.upperCard').innerText(),/0933-01-01[^]*c_aargau/);
      assert.ok(await $('#borders .chosen.upper').count());
      const transform=()=>$('#upperPatterns pattern').first().getAttribute('patternTransform');
      const scale=await transform();
      await $('#plus').click();
      assert.notEqual(await transform(),scale);
      await $('#language').click();
      assert.match(await $('.upperCard').innerText(),/Upper only.*Kingdom/);
      await $('#layers').click();
      await $('#upperRealm').uncheck();
      await page.reload();
      await $('body.ck').waitFor();
      assert.equal(await $('#upperRealm').isChecked(),false);
      assert.equal(await $('.upperCard,#borders .upper').count(),0);
      assert.equal(await $('#borders .chosen').getAttribute('data-id'),'c_aargau');
      await $('#layers').click();
      await $('#upperRealm').check();
      await $('#layers').click();
      await $('#lens').selectOption('kingdom');
      assert.ok(await $('#upperOption').evaluate(el=>el.hidden));
      assert.equal(await $('.upperCard,#upperPatterns *,#borders .upper').count(),0);
      await $('#lens').selectOption('realm');
      await patterns();
      await $('#landmark').selectOption('11781001');
      assert.equal(await $('#borders .upper').count(),28);
      await patterns();
      await $('#landmark').selectOption('10660915');
      assert.equal(await $('#upperPatterns *,#borders .upper').count(),0);
      await page.setViewportSize({width:320,height:640});
      await open('?mode=ck3&date=0945-01-01&lang=en');
      await $('body.ck').waitFor();
      await $('#toggle').click();
      assert.ok(await $('#reviewFilters').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await $('[data-review=disputed]').click();
      assert.equal(await $('#items .row').count(),12);
      await $('#items .row').first().click();
      assert.equal(await $('#borders .chosen').getAttribute('fill'),'url(#conflictHatch)');
      await $('#traditional').click();
      assert.equal(await $('#upperPatterns *,#borders .upper,.upperCard').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log(channel+' render checks passed. SVG reuse, decoded history and date-only fallback'+
      (local?', local search, selection, inferred realms, overlays and mode changes.':'.'));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
