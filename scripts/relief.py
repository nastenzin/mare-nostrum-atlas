from inputs import CACHE, ensure
from zipfile import ZipFile

ensure({'SR_50M.zip': ('https://naturalearth.s3.amazonaws.com/50m_raster/SR_50M.zip',
                       'ff810f5f2747463fd8ffa612b23e5f5e5d593a345218976872b6749610976ab7')})
with ZipFile(CACHE/'SR_50M.zip') as src:
    (CACHE/'terrain.tif').write_bytes(src.read('SR_50M.tif'))
