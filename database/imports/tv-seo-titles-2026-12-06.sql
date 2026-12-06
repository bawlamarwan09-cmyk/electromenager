-- Idempotent, narrowly scoped title update. Does not change URL, SKU, price, stock, images, or publication status.
-- Existing manually edited names are retained. Inspect the final result before committing.
BEGIN;
CREATE TEMP TABLE tv_title_update(slug text PRIMARY KEY, previous_name text, new_name text) ON COMMIT DROP;
INSERT INTO tv_title_update VALUES
  ('televiseurs-photo-104', 'Téléviseur Elexia', 'Smart TV Elexia 55 pouces Google TV'),
  ('televiseurs-photo-194', 'Téléviseur Elexia', 'Smart TV Elexia Google TV – 32EAHD-A24'),
  ('televiseurs-photo-108', 'Téléviseur Hisense A4 · 32 pouces', 'TV Hisense 32 pouces – Série A4'),
  ('televiseurs-photo-205', 'Téléviseur KOLN KH32SM · 32 pouces HD Android 14', 'Smart TV KOLN 32 pouces HD Android 14 – KH32SM'),
  ('televiseurs-photo-202', 'Téléviseur KOLN KH43SM · 43 pouces Full HD Android 14', 'Smart TV KOLN 43 pouces Full HD Android 14 – KH43SM'),
  ('televiseurs-photo-103', 'Téléviseur LG 43LM63 · 43 pouces', 'TV LG 43 pouces – Série 43LM63'),
  ('televiseurs-photo-195', 'Téléviseur LG 43LM63 · 43 pouces', 'TV LG 43 pouces – Série 43LM63'),
  ('televiseurs-photo-197', 'Téléviseur LG UA73 · 55 pouces UHD AI', 'TV LG 55 pouces UHD AI – Série UA73'),
  ('televiseurs-photo-196', 'Téléviseur Recson 0515206 · 50 pouces Google TV', 'Smart TV Recson 50 pouces Google TV – 0515206'),
  ('televiseurs-photo-203', 'Téléviseur Recson 0515209 · 43 pouces QLED Full HD Android 14', 'Smart TV Recson 43 pouces QLED Full HD Android 14 – 0515209'),
  ('televiseurs-photo-106', 'Téléviseur Star Vision 515043 · 43 pouces Full HD', 'TV Star Vision 43 pouces Full HD – 515043'),
  ('televiseurs-photo-109', 'Téléviseur Star Vision 515043 · 43 pouces Full HD', 'TV Star Vision 43 pouces Full HD – 515043'),
  ('televiseurs-photo-199', 'Téléviseur Star Vision 515043 · 43 pouces Full HD Android 14', 'Smart TV Star Vision 43 pouces Full HD Android 14 – 515043'),
  ('televiseurs-photo-105', 'Téléviseur Star Vision', 'TV Star Vision – 515032'),
  ('televiseurs-photo-204', 'Téléviseur Techvision · 32 pouces QLED Full HD Android 15', 'Smart TV Techvision 32 pouces QLED Full HD Android 15'),
  ('televiseurs-photo-198', 'Téléviseur Techvision · 65 pouces 4K Android 15', 'Smart TV Techvision 65 pouces 4K Android 15'),
  ('televiseurs-photo-193', 'Téléviseur Venezia', 'Smart TV Venezia 32 pouces LED Google TV'),
  ('televiseurs-photo-201', 'Téléviseur Venezia', 'TV Venezia – Modèle à confirmer'),
  ('general-tecnomatic-led32hd2', 'TV LED General Tecnomatic LED32HD2 · 32 pouces HD', 'TV LED General Tecnomatic 32 pouces HD – LED32HD2'),
  ('general-tecnomatic-led43fhd2s', 'Smart TV General Tecnomatic LED43FHD2S · 43 pouces Full HD', 'Smart TV General Tecnomatic 43 pouces Full HD – LED43FHD2S'),
  ('starvision-0515018-1s', 'Smart TV StarVision 0515018 1S · 32 pouces HD Ready Android 14', 'Smart TV Star Vision 32 pouces HD Ready Android 14 – 0515018 1S'),
  ('starvision-0515040-40-pouces', 'Smart TV StarVision 0515040 · 40 pouces', 'Smart TV Star Vision 40 pouces Wi-Fi – 0515040');
UPDATE product p SET name = t.new_name
FROM tv_title_update t, category c
WHERE p.slug=t.slug AND p.category_id=c.id AND c.slug='televiseurs' AND p.name=t.previous_name AND p.name<>t.new_name;
SELECT t.slug, p.name, CASE WHEN p.id IS NULL THEN 'missing' WHEN p.name=t.new_name THEN 'updated' ELSE 'manual review' END AS result
FROM tv_title_update t LEFT JOIN product p ON p.slug=t.slug ORDER BY t.slug;
COMMIT;
