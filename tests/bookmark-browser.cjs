const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.ATLAS_URL||'http://127.0.0.1:8080/';

(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(15000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const $=s=>page.locator(s);
    const click=s=>$(s).click();
    const param=k=>new URL(page.url()).searchParams.get(k);
    const open=async(date,county='',lang='zh',layer='bookmark')=>{
      await page.goto(new URL('?mode=ck3&date='+date+'&layer='+layer+'&lang='+lang+'&county='+county,base).href);
      await $('body.ck').waitFor();
      if(await $('#panel').isHidden())await click('#toggle');
      assert.equal(param('layer'),layer);
      assert.equal(param('date'),date);
    };
    for(const [date,counts] of [['0867-01-01',[1478,0,0,18]],['1066-09-15',[1466,2,6,22]],['1178-10-01',[1388,18,59,31]]]){
      await open(date);
      assert.deepEqual((await $('#reviewFilters b').allTextContents()).map(Number),counts);
      assert.equal(await $('#borders .estimated').count(),counts[1]);
      assert.equal(await $('#borders .continued').count(),counts[2]);
      assert.equal(await $('#borders .unresolved').count(),counts[3]);
      await click('[data-review=unknown]');
      assert.equal(await $('#items .row').count(),counts[3]);
    }
    await click('[data-gap=conflict]');
    assert.equal(await $('#items .row').count(),2);
    await $('#search').fill('c_dinawar');
    await click('#items .row');
    assert.equal(await $('.peerPath').count(),5);
    assert.match(await $('.bookmarkCard').innerText(),/分歧/);
    await click('#detail > button:first-child');
    await $('#search').fill('');
    await click('[data-review=partial]');
    await click('[data-gap=e_persia]');
    assert.equal(await $('#items .row').count(),39);
    await $('#search').fill('c_abbadan');
    await click('#items .row');
    assert.match(await $('.bookmarkCard.partial').innerText(),/1157-05-08/);
    await click('.beforeVacancy');
    assert.equal(param('date'),'1157-05-07');
    assert.equal(await $('.bookmarkCard').count(),0);
    assert.equal(await $('#reviewFilters').isHidden(),true);
    await click('#detail [data-start="11781001"]');
    assert.equal(param('date'),'1178-10-01');
    assert.equal(param('county'),'c_abbadan');
    await open('1178-10-01','c_annaba','zh','realm');
    assert.equal(await $('#borders .unresolved,#borders .upper').count(),108);
    assert.equal(await $('#borders .upper').count(),28);
    await click('.auditJump');
    assert.equal(param('layer'),'bookmark');
    await click('.peerPath');
    assert.equal(param('county'),'c_constantine');
    await open('1066-09-14');
    assert.equal(await $('#items [data-start]').count(),3);
    await click('#items [data-start="10660915"]');
    assert.equal(param('date'),'1066-09-15');
    assert.equal(await $('[data-review=parallel] b').innerText(),'2');
    await page.setViewportSize({width:390,height:844});
    for(const lang of ['zh','en']){
      await open('1178-10-01','c_annaba',lang);
      assert.match(await $('.bookmarkCard.parallel').innerText(),lang==='zh'?/兼领推测/:/Shared-holder estimate/);
      assert.ok(await $('.bookmarkCard').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await click('#detail > button:first-child');
      await click('[data-review=parallel]');
      assert.equal(await $('#items .row').count(),18);
      assert.ok(await $('#reviewFilters').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    assert.deepEqual(errors,[]);
    console.log('Bookmark checks passed: exact dates, paths, vacancies, conflicts, upper titles, mobile and bilingual layouts.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
