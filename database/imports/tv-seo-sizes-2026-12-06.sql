-- Exact model matches verified against Moroccan retail catalogues.
-- Elexia 32EAHD-A24: Marjanemall / Electroone; Star Vision 515032: MRTECK / Jumia.
BEGIN;
CREATE TEMP TABLE tv_sizes(slug text PRIMARY KEY, previous_name text, intermediate_name text, new_name text, model text) ON COMMIT DROP;
INSERT INTO tv_sizes VALUES
('televiseurs-photo-194','Téléviseur Elexia','Smart TV Elexia Google TV – 32EAHD-A24','Smart TV Elexia 32 pouces Google TV – 32EAHD-A24','32EAHD-A24'),
('televiseurs-photo-105','Téléviseur Star Vision','TV Star Vision – 515032','Smart TV Star Vision 32 pouces Android 14 – 515032','515032');
UPDATE product p SET name=t.new_name FROM tv_sizes t, category c
WHERE p.slug=t.slug AND p.category_id=c.id AND c.slug='televiseurs'
AND p.name IN (t.previous_name,t.intermediate_name)
AND EXISTS(SELECT 1 FROM product_specification s WHERE s.product_id=p.id AND s.value=t.model AND s.label IN ('Référence visible','Référence constructeur'));
INSERT INTO product_specification(product_id,label,value,display_order)
SELECT p.id,'Taille indiquée','32 pouces',COALESCE((SELECT MAX(s.display_order)+1 FROM product_specification s WHERE s.product_id=p.id),0)
FROM product p JOIN tv_sizes t ON p.slug=t.slug JOIN category c ON c.id=p.category_id
WHERE c.slug='televiseurs' AND p.name=t.new_name
AND EXISTS(SELECT 1 FROM product_specification s WHERE s.product_id=p.id AND s.value=t.model AND s.label IN ('Référence visible','Référence constructeur'))
ON CONFLICT(product_id,label) DO NOTHING;
SELECT p.slug,p.name,s.value AS taille FROM product p JOIN tv_sizes t ON t.slug=p.slug LEFT JOIN product_specification s ON s.product_id=p.id AND s.label='Taille indiquée';
COMMIT;
