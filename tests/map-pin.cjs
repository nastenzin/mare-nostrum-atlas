const assert=require('node:assert/strict');

// ResizeObserver can replace the entire marker between Playwright calls.
// Read the current circle, map rectangle and hit target in one browser task.
module.exports=async function checkMapPin(page){
  const result=await page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const circle=document.querySelector('#marker circle');
    if(!circle)return {problem:'missing pin'};
    const p=circle.getBoundingClientRect(),m=document.querySelector('#map').getBoundingClientRect();
    if(!p.width||!p.height)return {problem:'hidden pin'};
    const x=p.left+p.width/2,y=p.top+p.height/2;
    if(x<=m.left||x>=m.right||y<=m.top||y>=m.bottom)return {problem:'pin outside map',x,y};
    if(!document.elementFromPoint(x,y)?.closest('#map'))return {problem:'pin obscured',x,y};
    return null;
  });
  assert.equal(result,null,'Pin check at '+page.url()+' '+JSON.stringify(result));
};
