const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.ATLAS_URL||'http://127.0.0.1:8080/';
(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const $=s=>page.locator(s);
    const param=k=>new URL(page.url()).searchParams.get(k);
    const click=s=>$(s).click();
    const open=async query=>{
      await page.goto(new URL(query,base).href);
      await $('#message').waitFor({state:'hidden'});
      if(query.includes('mode=ck3'))await $('body.ck').waitFor();
    };
    const fits=async s=>assert.ok(await $(s).evaluate(el=>el.scrollWidth<=el.clientWidth+1&&
      el.getBoundingClientRect().right<=innerWidth+1),s);
    await open('?event=barcelona&compare=event');
    assert.match(await $('[data-annual="985"]').innerText(),/无覆盖/);
    assert.match(await $('.sampleReading').allInnerTexts().then(rows=>rows.join(' ')),/985 · 巴塞罗那/);
    await open('?place=barcelona&y=985');
    await $('#guideContent .guideMore').first().click();
    assert.equal(param('compare'),'nw');
    assert.match(await $('.nowAt').innerText(),/西北对照点[^]*巴塞罗那/);
    if(!process.env.SKIP_CK3){
      const rouen='?mode=ck3&date=0945-01-01&place=rouen';
      await open(rouen);
      assert.match(await $('.countyTerms').innerText(),/0885-01-01[^]*0988-12-31/);
      assert.match(await $('.liegeCard.supported').innerText(),/诺曼底[^]*97.4%/);
      await click('.liegeCard button');
      assert.equal(param('layer'),'regional');
      assert.equal(param('county'),'c_rouen');
      await click('.liegeCard button');
      assert.equal(await $('#wikiScope').inputValue(),'dukes');
      assert.equal(await $('#wikiCrown').inputValue(),'d_normandy');
      await click('#wikiIndex .close');
      await click('[data-term="8841231"]');
      assert.equal(param('date'),'0884-12-31');
      await click('.countyTerms summary');
      await click('[data-term="8850101"]');
      assert.equal(param('date'),'0885-01-01');
      await click('[data-term="9890101"]');
      assert.equal(param('date'),'0989-01-01');
      assert.equal(param('county'),'c_rouen');
      await open('?mode=ck3&date=0945-01-01&layer=regional');
      await click('[data-review=supported]');
      const n=await $('#borders .estimated').count();
      assert.ok(n>0);
      assert.equal(await $('#items .row').count(),n);
      assert.equal(Number(await $('[data-review=supported] b').innerText()),n);
      await $('#search').fill('c_rouen');
      await click('#items .row');
      assert.equal(param('county'),'c_rouen');
      await click('#detail > button');
      for(let i=1;i<=3;i++){
        await click('#shortcuts button:nth-child('+i+')');
        assert.equal(await $('#borders .estimated').count(),0);
        assert.ok(await $('[data-review=supported]').isDisabled());
      }
      for(const place of ['istanbul','rouen','stamford','beirut','mahdia','valencia','noyon','lisbon','venice','verdun']){
        await open('?mode=ck3&date=0945-01-01&place='+place);
        const county=param('county');
        assert.equal(await $('.registrationMap circle').count(),2);
        await click('[data-site=county]');
        assert.equal(param('compare'),'county');
        assert.equal(param('county'),county);
        assert.match(await $('.nowAt').innerText(),/领地内参照/);
        assert.equal(await $('[data-site=county]').getAttribute('aria-pressed'),'true');
        await click('[data-site=city]');
        assert.equal(param('compare'),null);
        assert.equal(param('county'),county);
      }
      await open('?mode=ck3&event=stamford&compare=event');
      await click('.siteLink');
      assert.equal(param('place'),'stamford');
      assert.equal(param('date'),'1066-09-25');
      assert.match(await $('[data-site=city] small').innerText(),/英格兰/);
      assert.match(await $('[data-site=county] small').innerText(),/挪威/);
      await click('[data-site=county]');
      await page.reload();await $('.siteCheck').waitFor();
      assert.equal(await $('[data-site=county]').getAttribute('aria-pressed'),'true');
      await click('#traditional');
      assert.equal(param('compare'),null);
      assert.equal(await $('.siteCheck').count(),0);
      for(const [width,height] of [[320,640],[844,390]]){
        await page.setViewportSize({width,height});
        await open(rouen+'&layer=regional&lang=en&compare=county');
        await fits('#guideContent');await fits('.siteCheck');
        assert.match(await $('.nowAt').innerText(),/County sample/);
        await click('#guideToggle');await click('#toggle');
        await fits('#detail');await fits('.countyTerms');
        await click('[data-term="9890101"]');
        assert.equal(param('date'),'0989-01-01');
      }
    }
    await page.route('**/local/atlas.json.gz',route=>route.abort());
    await page.goto(new URL('?mode=ck3&date=0945-01-01&place=rouen&compare=county',base).href);
    await $('.nowAt').waitFor();
    assert.equal(param('compare'),null);
    assert.equal(param('mode'),null);
    assert.equal(await $('.siteCheck').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Locations passed. Annual comparison, safe fallback'+(process.env.SKIP_CK3?'':', 10 site switches, term gaps, liege filters, bookmarks and compact layouts.'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
