// Event comparison navigation in a real browser. No external requests required.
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
    const $=selector=>page.locator(selector);
    const param=key=>new URL(page.url()).searchParams.get(key);
    const click=selector=>$(selector).click();
    const open=async query=>{
      await page.goto(new URL(query,base).href);
      await $('#message').waitFor({state:'hidden'});
      if(query.includes('mode=ck3'))await $('body.ck').waitFor();
    };
    const sizeCheck=async()=>{
      assert.ok(await page.evaluate(()=>[document.body,...document.querySelectorAll('#guide,#guideContent,.compareCurrent,.deltaBox,.compareSteps')]
        .every(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1)));
    };
    await open('?event=hastings');
    await click('.story.focused .compareJump');
    assert.equal(param('compare'),'event');
    assert.equal(await $('.annualRow').count(),3);
    await click('[data-annual="1065"]');
    assert.equal(param('y'),'1065');
    await page.reload();await $('.compareTop').waitFor();
    assert.equal(await $('.annualRow[aria-current]').getAttribute('data-annual'),'1065');
    await click('.compareTop button:first-child');
    assert.equal(param('y'),'1066');
    assert.equal(param('compare'),null);
    if(!process.env.SKIP_CK3){
      await click('#feudal');await $('body.ck').waitFor();
      assert.equal(param('date'),'1066-10-14');
      assert.equal(param('county'),'c_sussex');
      const story=await $('.story.focused').boundingBox(),rail=await $('#guideContent').boundingBox();
      assert.ok(story.y>=rail.y-1&&story.y+story.height<=rail.y+rail.height+1);
      await click('.story.focused .compareJump');
      assert.match(await $('.compareCurrent').innerText(),/威廉/);
      await click('[data-step="-1"]');
      assert.match(await $('.compareCurrent').innerText(),/哈罗德/);
      assert.equal(param('date'),'1066-10-13');
      await click('.deltaToggle');
      assert.equal(param('changes'),'1');
      assert.equal(await $('.eventDelta .realm').count(),9);
      assert.equal(await $('.eventDelta .ruler').count(),40);
      assert.equal(await $('.eventDelta [data-change=c_sussex]').getAttribute('class'),'ruler');
      assert.ok(await $('.eventDelta path').evaluateAll(rows=>rows.every(p=>getComputedStyle(p).pointerEvents==='none')));
      await page.reload();await $('.eventDelta').waitFor({state:'attached'});
      assert.equal(param('date'),'1066-10-13');
      await click('[data-step="0"]');
      assert.equal(param('date'),'1066-10-14');
      assert.equal(param('changes'),'1');
      await click('[data-step="1"]');
      assert.equal(param('date'),'1066-10-15');
      assert.equal(param('changes'),null);
      assert.equal(await $('.eventDelta').count(),0);
      await click('.compareTop button:last-child');
      assert.equal(param('mode'),null);
      await click('.compareTop button:last-child');
      assert.equal(param('date'),'1066-10-15');
      await click('.compareTop button:first-child');
      assert.equal(param('date'),'1066-10-14');
      await open('?mode=ck3&event=manzikert&compare=event&changes=1');
      assert.equal(await $('.eventDelta [data-change]').count(),131);
      assert.equal(param('date'),'1071-08-26');
      await click('[data-endpoint="10710825"]');
      assert.equal(param('date'),'1071-08-25');
      assert.match(await $('.compareCurrent').innerText(),/拜占庭|东罗马/);
      await click('#language');
      assert.match(await $('.compareCurrent').innerText(),/Byzanti/);
      await click('[data-trace="10710826"]');
      assert.match(await $('.compareCurrent').innerText(),/Persia/);
      await open('?mode=ck3&event=stamford&compare=event&county=c_rome');
      assert.equal(param('county'),'c_east_riding');
      await click('.pointNotice button');
      assert.equal(param('county'),'c_north_riding');
      await page.reload();await $('.pointNotice button').waitFor();
      assert.equal(param('county'),'c_north_riding');
      await click('.compareTop button:first-child');
      assert.equal(param('county'),'c_east_riding');
      await open('?mode=ck3&event=basil&compare=event');
      assert.equal(await $('[data-annual="866"]').count(),0);
      assert.ok(await $('.pointNotice').isVisible());
      assert.ok(await $('.deltaToggle').isDisabled());
      await open('?mode=ck3&event=arles&compare=event&date=1178-10-01');
      assert.equal(param('date'),'1178-10-01');
      assert.equal(await $('.compareSteps').count(),0);
      assert.equal(await $('[data-annual="1179"]').count(),0);
      await click('.deltaToggle');
      assert.equal(param('date'),'1178-12-31');
      await click('.deltaDates button:first-child');
      assert.equal(param('date'),'1177-12-31');
      await click('.deltaToggle');
      assert.equal(await $('.eventDelta').count(),0);
      await open('?mode=ck3&event=marrakesh-founded&compare=event&date=1071-05-14');
      assert.equal(await $('.annualRow').count(),5);
      assert.equal(param('date'),'1071-05-14');
      assert.equal(await $('.compareSteps').count(),0);
      for(const [width,height] of [[320,640],[390,820],[844,390],[768,920]]){
        await page.setViewportSize({width,height});
        await open('?mode=ck3&lang=en&event=manzikert&compare=event');
        await sizeCheck();await click('[data-step="-1"]');
        assert.equal(param('date'),'1071-08-25');
        await click('.deltaToggle');
        await sizeCheck();
        await click('#guideToggle');
        assert.ok(await $('#guideBody').isHidden());
        assert.equal(await $('.eventDelta .realm').count(),40);
      }
    }
    await page.setViewportSize({width:1280,height:850});
    await page.route('**/local/atlas.json.gz',route=>route.abort());
    await page.goto(new URL('?mode=ck3&event=edessa&compare=event&changes=1',base).href);
    await $('#ckError').waitFor();
    assert.equal(param('mode'),null);
    assert.equal(param('changes'),null);
    assert.equal(await $('.annualRow').count(),3);
    assert.equal(await $('.deltaBox').count(),0);
    await click('.compareTop button:first-child');
    assert.equal(param('event'),'edessa');
    assert.deepEqual(errors,[]);
    console.log('Event comparisons passed with annual point readings and fallback'+
      (process.env.SKIP_CK3?'':', daily transitions, map overlays, mode changes, alternate counties and four compact viewports.'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
