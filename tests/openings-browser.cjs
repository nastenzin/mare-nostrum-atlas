const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.ATLAS_URL||'http://127.0.0.1:8080/';

(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(13000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const $=s=>page.locator(s);
    const click=s=>$(s).click();
    const param=name=>new URL(page.url()).searchParams.get(name);
    const open=async query=>{
      await page.goto(new URL(query,base).href);
      await $('#message').waitFor({state:'hidden'});
    };
    await open('?y=1453');
    await click('#browseEvents');
    await click('.seriesList summary');
    await click('.seriesList [data-series="867"]');
    assert.equal(param('series'),'867');
    assert.equal(param('y'),'867');
    assert.equal(await $('.eventRow').count(),5);
    await click('[data-event=verdun-843]');
    assert.equal(await $('.compareJump').count(),0);
    assert.equal(param('y'),'843');
    await click('[data-event=meerssen-870]');
    assert.equal(await $('.story.focused [data-qid=Q160205]').count(),1);
    await click('.compareJump');
    await page.reload();
    await click('.compareTop button:first-child');
    assert.equal(param('series'),'867');
    assert.equal(param('event'),'meerssen-870');
    await click('.seriesTabs [data-series="1066"]');
    assert.equal(await $('.eventRow').count(),8);
    await click('[data-event=harold-crowned]');
    assert.equal(await $('.story.focused .guideNote a').count(),1);
    await click('[data-event=london-charter]');
    await click('.storyFoot button');
    assert.equal(param('place'),'london');
    assert.equal(param('series'),null);
    assert.equal(await $('[data-event=london-charter]').count(),1);
    await open('?series=1066&event=legnano');
    assert.equal(param('series'),null);
    await open('?series=constructor&y=1066');
    assert.equal(await $('.seriesTabs').count(),0);
    if(!process.env.SKIP_CK3){
      await open('?mode=ck3&series=1066');
      await $('body.ck').waitFor();
      assert.equal(param('date'),'1066-09-15');
      await click('[data-event=fulford]');
      assert.equal(param('date'),'1066-09-20');
      await click('[data-event=pevensey-landing]');
      assert.equal(param('date'),'1066-09-28');
      assert.equal(param('county'),'c_sussex');
      await click('[data-origin="1066"]');
      assert.equal(param('date'),'1066-09-15');
      await click('.seriesTabs [data-series="1178"]');
      assert.equal(param('date'),'1178-10-01');
      await click('[data-event=constance-1183]');
      assert.equal(param('mode'),null);
      assert.equal(param('series'),'1178');
      assert.equal(await $('.compareJump').count(),0);
      await click('[data-origin="1178"]');
      await click('#feudal');
      await $('body.ck').waitFor();
      assert.equal(param('date'),'1178-10-01');
    }
    for(const [width,height,lang] of [[320,640,'zh'],[390,844,'en']]){
      await page.setViewportSize({width,height});
      await open('?series=1178&event=venice-1177&lang='+lang);
      await $('.seriesIntro').waitFor();
      const checkSplit=async()=>{
        const map=await $('#map').boundingBox(),guide=await $('#guide').boundingBox();
        assert.ok(map.height>120&&map.y+map.height<=guide.y+1,'story covers map');
        const pin=await $('#marker circle').first().boundingBox();
        assert.ok(await page.evaluate(({x,y,width,height})=>
          !!document.elementFromPoint(x+width/2,y+height/2)?.closest('#map'),pin));
      };
      await checkSplit();
      await click('#guide .growPane');
      assert.ok((await $('#guide').boundingBox()).height>=(await $('main').boundingBox()).height-1);
      await click('#guide .growPane');
      await checkSplit();
      assert.equal(await $('.eventRow').count(),9);
      assert.equal(await $('.story.focused [data-qid=Q788050]').count(),1);
      assert.ok(await $('#guideContent').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      await click('.seriesTabs [data-series="867"]');
      assert.equal(param('y'),'867');
      await checkSplit();
    }
    assert.deepEqual(errors,[]);
    console.log('Opening stories passed. All three starts, source notes, reload, comparison, small screens.'+
      (process.env.SKIP_CK3?' Traditional map only.':' Both map modes and fallback.'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
