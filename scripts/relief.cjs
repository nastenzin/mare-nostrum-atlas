// Reproject Natural Earth shaded relief, geographic half-pixel centres -> Mercator.
const sharp = require('sharp');
async function main() {
  const {MercatorProjector} = await import('../src/projector.js');
  const projection = new MercatorProjector(3600, 6000, {west:-12,east:55,south:15,north:72});
  const [x0,y0] = projection.toScreen(-12,72);
  const [x1,y1] = projection.toScreen(55,15);
  const {data,info} = await sharp('.audit/terrain.tif').greyscale().raw().toBuffer({resolveWithObject:true});
  const width=2010, height=Math.round(width*(y1-y0)/(x1-x0));
  const raster = Buffer.alloc(width*height);
  for(let row=0; row<height; row++) {
    const lat=projection.toGeo(x0,y0+(row+.5)*(y1-y0)/height)[1];
    const y=(90-lat)*info.height/180-.5, i=Math.floor(y), w=y-i;
    for(let col=0; col<width; col++) {
      const x=Math.floor((168+67*(col+.5)/width)*info.width/360);
      raster[row*width+col]=Math.round(data[i*info.width+x]*(1-w)+data[(i+1)*info.width+x]*w);
    }
  }
  await sharp(raster,{raw:{width,height,channels:1}}).webp({quality:88}).toFile('data/relief.webp');
  console.log(info,width,height);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
