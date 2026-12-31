// Browser checks for the reading layout, including the cache-free static atlas.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.ATLAS_URL||'http://127.0.0.1:8080/';
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    const $=s=>page.locator(s);
    const click=s=>$(s).first().click();
    const rect=s=>$(s).first().boundingBox();
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    async function open(query){
      await page.goto(new URL(query,base).href);
      await $('#message').waitFor({state:'hidden',timeout:20000});
      if(query.includes('mode=ck3'))await $('body.ck').waitFor();
      await settle();
    }
    async function pin(){
      await settle();
      const p=await rect('#marker circle');
      assert.ok(p);
      const x=p.x+p.width/2,y=p.y+p.height/2;
      assert.ok(await page.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('#map'),[x,y]),
        'pin obscured at '+x+', '+y);
    }
    async function layout(){
      await settle();
      const issues=await page.evaluate(()=>{
        const r=e=>e.getBoundingClientRect();
        const map=r(document.querySelector('#map'));
        const bad=[];
        const visible=s=>[...document.querySelectorAll(s)].filter(e=>r(e).width&&r(e).height);
        const overlap=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
        for(const e of visible('#tools,#shortcuts button,#toggle,#guideToggle,#options,#credit,#slider')){
          const b=r(e);
          if(b.left<-.5||b.top<0||b.bottom>innerHeight+.5||b.right>innerWidth+.5)bad.push(e.id||e.innerText);
        }
        const fixed=visible('#guide,#legend,#tools,#scale,#credit,#options');
        for(const e of visible('#labels text')){
          const b=r(e);
          if(b.left<map.left-1||b.right>map.right+1||b.top<map.top-1||b.bottom>map.bottom+1||
            fixed.some(o=>overlap(r(o),b)))bad.push(e.textContent);
          fixed.push(e);
        }
        for(const e of visible('#guide:has(#guideBody:not([hidden])),#legend:has(#panel:not([hidden]))')){
          if(overlap(r(e),map))bad.push('map covered by '+e.id);
        }
        return bad;
      });
      assert.deepEqual(issues,[],JSON.stringify(page.viewportSize())+' '+page.url()+' '+issues.join(' / '));
    }
    await open('?y=395');
    await layout();
    const original=await rect('#map'),url=page.url();
    await page.keyboard.press('f');
    assert.equal(await $('#focusMap').getAttribute('aria-pressed'),'true');
    assert.ok((await rect('#map')).width>original.width+400);
    assert.equal(await $('#guide').isVisible(),false);
    await click('#layers');await page.keyboard.press('Escape');
    assert.equal(await $('#options').isVisible(),false);
    assert.ok(await $('main.mapOnly').count());
    await page.keyboard.press('Escape');await layout();
    assert.deepEqual(await rect('#map'),original);
    assert.equal(page.url(),url);
    await click('#focusMap');await page.keyboard.press('/');
    assert.ok(await $('#lookup').evaluate(el=>document.activeElement===el));
    await page.keyboard.press('f');
    assert.equal(await $('#lookup').inputValue(),'f');
    await $('#lookup').fill('Paris');await $('#lookup').press('Enter');await pin();
    await click('#focusMap');await pin();await click('#focusMap');await pin();
    assert.ok(page.url().includes('place=paris'));
    await page.setViewportSize({width:390,height:844});
    await click('#home');await settle();
    const target=await page.evaluate(()=>{
      const r=document.querySelector('#map').getBoundingClientRect();
      for(let y=r.bottom-65;y>r.top+r.height*.6;y-=8){
        for(let x=r.left+50;x<r.right-50;x+=8){
          if(document.elementFromPoint(x,y)?.matches('#borders path[data-id]'))return {x,y};
        }
      }
    });
    assert.ok(target);
    await page.mouse.click(target.x,target.y);
    await $('#detail').waitFor();await pin();await layout();
    for(const [width,height] of [[320,640],[360,540],[390,844],[560,320],[844,390],[768,920]]){
      await page.setViewportSize({width,height});
      await open('?y=1066&event=hastings');
      await pin();await layout();
      if(width<=390){
        await click('#guide .growPane');
        assert.ok(await $('main.reading').count());
        assert.ok((await rect('#guide')).height>(await rect('main')).height-1);
        await click('#guide .growPane');await pin();
      }
      await click('#toggle');await layout();
      if(width<=390){
        await click('#legend .growPane');await page.keyboard.press('Escape');
        assert.equal(await $('main.reading').count(),0);
      }
      await click('#layers');await layout();
      assert.ok(await $('#options').isVisible());
      assert.equal(await $('#frontierOption').isVisible(),false);
      await click('#layers');
    }
    if(!process.env.SKIP_CK3){
      await page.setViewportSize({width:1366,height:768});
      await open('?mode=ck3&date=1066-09-15');
      await click('#home');await layout();
      assert.equal(await $('#legendTitle').innerText(),'政权图例');
      await click('#toggle');
      assert.equal(await $('#legendTitle').innerText(),'政权与领主');
      await click('#toggle');
      assert.equal(await $('.yearEntry').count(),6);
      assert.equal(await $('.yearEntry.story').count(),0);
      const edge=await $('#frontiers').getAttribute('d');
      assert.ok(edge.startsWith('M'));
      await click('#layers');
      for(const layer of ['frontiers','borders']){
        const control=$('[data-layer='+layer+']');
        await control.uncheck();
        assert.equal(await $('#frontiers').evaluate(el=>getComputedStyle(el).display),'none');
        await control.check();
        assert.ok(await $('#map[data-realms]').count());
      }
      await page.keyboard.press('Escape');
      assert.equal(await $('#options').isVisible(),false);
      await $('#lens').selectOption('county');
      assert.equal(await $('#frontiers').getAttribute('d'),'');
      await $('#lens').selectOption('realm');
      assert.equal(await $('#frontiers').getAttribute('d'),edge);
      await $('#search').fill('c_london');
      assert.match(await $('#count').innerText(),/^\d+ \/ \d+$/);
      await $('#search').fill('');
      await click('.yearEntry[data-event=hastings]');await pin();
      assert.equal(await $('.story.yearEntry[aria-current=true]').count(),1);
      assert.ok(page.url().includes('date=1066-10-14'));
      await click('#language');await layout();
      await click('#plus');await layout();
      assert.equal(await $('#map').getAttribute('data-zoom'),'near');
      await click('#home');
      await page.setViewportSize({width:320,height:640});
      await open('?mode=ck3&date=1178-10-01&lang=en&layer=bookmark');
      await click('#toggle');await layout();
      await click('#legend .growPane');
      await click('#items .row');
      await pin();
      await click('#focusMap');await click('#layers');await layout();
      assert.ok(await $('#frontierOption').isVisible());
    }
    assert.deepEqual(errors,[]);
    console.log('Reading checks passed. Focus, shortcuts, labels, pins, panel geometry and timeline'+
      (process.env.SKIP_CK3?'.':', local realm borders, date selection and lists.'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
