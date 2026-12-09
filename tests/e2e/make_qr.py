# image de test du scanner : petit QR (10 % de la largeur) au centre d'une image 1280×960 → /tmp/qr.y4m
import qrcode, subprocess
from PIL import Image
q = qrcode.make('SPD:oq1:123456').convert('RGB').resize((120, 120))
bg = Image.new('RGB', (1280, 960), (200, 200, 200)); bg.paste(q, (580, 420)); bg.save('/tmp/qr.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', '/tmp/qr.png', '-t', '3', '-pix_fmt', 'yuv420p', '-r', '10', '/tmp/qr.y4m'], check=True)
