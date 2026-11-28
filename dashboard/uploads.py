"""Bounded multipart image uploads using only the Python standard library."""
from email.parser import BytesParser
from email.policy import default
import secrets
import struct

MAX_REQUEST = 25 * 1024 * 1024
MAX_IMAGE = 8 * 1024 * 1024


def parse(content_type, body):
    if '\r' in content_type or '\n' in content_type:
        raise ValueError('Formulaire invalide')
    message = BytesParser(policy=default).parsebytes(
        ('Content-Type: '+content_type+'\r\nMIME-Version: 1.0\r\n\r\n').encode()+body)
    if not message.is_multipart() or message.defects:
        raise ValueError('Formulaire invalide')
    form, photos = {}, []
    for part in message.iter_parts():
        name = part.get_param('name', header='content-disposition')
        if not name or part.is_multipart():
            raise ValueError('Formulaire invalide')
        payload = part.get_payload(decode=True) or b''
        filename = part.get_filename()
        if filename is not None:
            if not filename and not payload:
                continue
            if name not in ('main_photo', 'gallery_photos') or len(photos)>=7:
                raise ValueError('Choisissez au maximum 7 photos.')
            if name=='main_photo' and any(n=='main_photo' for n,_,_ in photos):
                raise ValueError('Choisissez une seule photo principale.')
            if name=='gallery_photos' and sum(n=='gallery_photos' for n,_,_ in photos)>=6:
                raise ValueError('Choisissez au maximum 6 photos supplémentaires.')
            photos.append((name, extension(payload), payload))
        else:
            if len(payload)>200000 or name in form:
                raise ValueError('Formulaire invalide')
            form[name]=payload.decode('utf-8')
    return form, photos


def extension(data):
    if not data or len(data)>MAX_IMAGE:
        raise ValueError('Chaque photo doit faire moins de 8 Mo.')
    if data.startswith(b'\x89PNG\r\n\x1a\n') and len(data)>=45 and data[12:16]==b'IHDR' and data[-8:]==b'IEND\xaeB`\x82':
        width,height=struct.unpack('>II', data[16:24])
        if 0<width<=20000 and 0<height<=20000 and width*height<=40000000:
            return '.png'
    elif data.startswith(b'\xff\xd8\xff') and data.endswith(b'\xff\xd9'):
        return '.jpg'
    elif len(data)>=20 and data[:4]==b'RIFF' and data[8:12]==b'WEBP' and data[12:16] in (b'VP8 ',b'VP8L',b'VP8X') and int.from_bytes(data[4:8],'little')+8==len(data):
        return '.webp'
    raise ValueError('Photo invalide. Utilisez PNG, JPEG ou WebP.')


def save(root, extension, data):
    folder=root/'public/images/catalogue-uploads'
    folder.mkdir(parents=True,exist_ok=True)
    filename=secrets.token_hex(20)+extension
    path=folder/filename
    with path.open('xb') as target:
        target.write(data)
    return path, '/images/catalogue-uploads/'+filename
