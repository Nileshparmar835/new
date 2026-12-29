from PIL import Image,ImageDraw
import glob
fs=sorted(glob.glob('frames/*.jpg'));S=Image.new('RGB',(405*5,720*((len(fs)+4)//5)))
for i,f in enumerate(fs):
    im=Image.open(f).resize((405,720));ImageDraw.Draw(im).text((8,8),f[-8:-4],fill='yellow');S.paste(im,(i%5*405,i//5*720))
S.save('sheet.jpg',quality=85)
