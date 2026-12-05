-- Add only these five products. Existing products, prices, stock and admin edits are preserved.

BEGIN;

INSERT INTO brand (id,slug,name) VALUES ('e-genial','e-genial','E.GENIAL') ON CONFLICT DO NOTHING;

INSERT INTO brand (id,slug,name) VALUES ('general-tecnomatic','general-tecnomatic','General Tecnomatic') ON CONFLICT DO NOTHING;

INSERT INTO brand (id,slug,name) VALUES ('koln','koln','Koln') ON CONFLICT DO NOTHING;

INSERT INTO brand (id,slug,name) VALUES ('star-vision','star-vision','Star Vision') ON CONFLICT DO NOTHING;

INSERT INTO category (id,universe_id,slug,name,advice) SELECT 'bouilloires',id,'bouilloires','Bouilloires','Choisissez la capacité selon vos besoins et vérifiez la puissance, les sécurités et les dimensions de la bouilloire.' FROM catalogue_universe WHERE slug='petit' ON CONFLICT DO NOTHING;

INSERT INTO category (id,universe_id,slug,name,advice) SELECT 'fers-a-repasser',id,'fers-a-repasser','Fers à repasser','Comparez la puissance, le réservoir et le revêtement de la semelle. Vérifiez les tissus compatibles et les consignes du fabricant.' FROM catalogue_universe WHERE slug='petit' ON CONFLICT DO NOTHING;

DO $$ BEGIN

IF (SELECT count(*) FROM category WHERE slug IN ('televiseurs','plaques-de-cuisson','bouilloires','rechauds-gaz','fers-a-repasser')) <> 5 THEN RAISE EXCEPTION 'Required catalogue categories are missing'; END IF;

END $$;

WITH added AS (
 INSERT INTO product (id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-starvision-0515018-1s','starvision-0515018-1s','0515018 1S','Smart TV StarVision 0515018 1S · 32 pouces HD Ready Android 14','La Smart TV StarVision 0515018 1S de la série 2026 associe une diagonale de 32 pouces, une définition HD Ready et un design à bordures fines. Son emballage indique un système basé sur Android 14, le Wi-Fi intégré, un récepteur DVB-T2/S2, la recopie d’écran Miracast et les mises à jour OTA. Le carton annonce une garantie officielle d’un an, dont les conditions sont à confirmer auprès d’Aura Volt. La disponibilité des applications dépend des services et de leurs conditions d’utilisation. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-starvision-0515018-1s.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='star-vision' AND c.slug='televiseurs'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification (product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Référence constructeur','0515018 1S',0),('Diagonale','32 pouces',1),('Définition','HD Ready',2),('Système indiqué','Smart OS basé sur Android 14',3),('Série','2026',4),('Connexion','Wi-Fi intégré',5),('Réception TV','DVB-T2/S2 intégré',6),('Partage d’écran','Miracast',7),('Mises à jour','OTA',8),('Design','Frameless — bordures fines',9),('Garantie indiquée sur l’emballage','1 an — conditions à confirmer',10)) s(label,value,position)
)
INSERT INTO product_image (id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-starvision-0515018-1s.webp','Illustration — Smart TV StarVision 0515018 1S · 32 pouces HD Ready Android 14',0 FROM added;

WITH added AS (
 INSERT INTO product (id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-general-tecnomatic-5-feux','general-tecnomatic-5-feux','general-tecnomatic-5-feux','Plaque de cuisson gaz General Tecnomatic · 5 feux','Cette plaque de cuisson General Tecnomatic comporte cinq brûleurs à gaz, comme l’indique son emballage. Elle permet de répartir plusieurs préparations sur la surface de cuisson. Avant de commander, faites confirmer la référence exacte, les dimensions et la découpe d’encastrement, le gaz compatible, le mode d’allumage et les sécurités. Ces informations ne sont pas lisibles sur les documents fournis. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-general-tecnomatic-5-feux.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='general-tecnomatic' AND c.slug='plaques-de-cuisson'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification (product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Marque indiquée','General Tecnomatic',0),('Type','Plaque de cuisson à gaz',1),('Foyers','5 brûleurs',2),('Référence exacte','À confirmer avant commande',3),('Dimensions et encastrement','À confirmer avant commande',4)) s(label,value,position)
)
INSERT INTO product_image (id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-general-tecnomatic-5-feux.webp','Illustration — Plaque de cuisson gaz General Tecnomatic · 5 feux',0 FROM added;

WITH added AS (
 INSERT INTO product (id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-e-genial-de-200','e-genial-de-200','DE-200','Bouilloire électrique E.GENIAL DE-200 · 2 L inox','La bouilloire électrique E.GENIAL DE-200 offre une capacité de 2 litres pour préparer l’eau de vos boissons chaudes. Son corps en acier inoxydable est associé à une poignée et un socle noirs. L’emballage indique une puissance de 1 500 à 1 750 W, un arrêt automatique ou manuel, une protection contre la surchauffe, un bouton marche/arrêt et un témoin lumineux. Les dimensions annoncées sont de 20,5 × 16,5 × 23,1 cm. Le temps de chauffe indiqué de 7 minutes 12 secondes pour 2 litres est une annonce du fabricant, variable selon les conditions d’utilisation. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-e-genial-de-200.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='e-genial' AND c.slug='bouilloires'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification (product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Référence constructeur','DE-200',0),('Capacité','2,0 L',1),('Puissance','1 500–1 750 W',2),('Matière indiquée','Acier inoxydable austénitique adapté au contact alimentaire',3),('Arrêt','Automatique / manuel',4),('Protection indiquée','Contre la surchauffe',5),('Commande','Bouton ON/OFF',6),('Indicateur','Témoin lumineux',7),('Dimensions indiquées','20,5 × 16,5 × 23,1 cm',8),('Temps de chauffe annoncé','2 L en 7 min 12 s — indication fabricant',9)) s(label,value,position)
)
INSERT INTO product_image (id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-e-genial-de-200.webp','Illustration — Bouilloire électrique E.GENIAL DE-200 · 2 L inox',0 FROM added;

WITH added AS (
 INSERT INTO product (id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-koln-rf4','koln-rf4','RF4','Réchaud à gaz Koln Triomphe RF4 · 3 feux','Le réchaud à gaz Koln Triomphe RF4 est un appareil à poser équipé de trois feux, identifiés sur son emballage. Le visuel montre deux grands brûleurs latéraux, un petit brûleur central, trois commandes frontales et un couvercle relevable. Il convient de vérifier le type de gaz et le détendeur requis auprès d’Aura Volt avant utilisation. Les dimensions, la puissance et la présence d’une sécurité gaz ne sont pas précisées sur la photo fournie. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-koln-rf4.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='koln' AND c.slug='rechauds-gaz'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification (product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Référence constructeur','RF4',0),('Gamme','Triomphe',1),('Type','Réchaud à gaz à poser',2),('Foyers','3 feux',3),('Commandes visibles','3 boutons frontaux',4),('Équipement visible','Couvercle relevable',5),('Gaz et détendeur compatibles','À confirmer avant utilisation',6)) s(label,value,position)
)
INSERT INTO product_image (id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-koln-rf4.webp','Illustration — Réchaud à gaz Koln Triomphe RF4 · 3 feux',0 FROM added;

WITH added AS (
 INSERT INTO product (id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-koln-t-607-c','koln-t-607-c','T-607-C','Fer à repasser Koln T-607-C · réservoir 180 ml','Le fer à repasser Koln T-607-C dispose d’un réservoir de 180 ml et d’une puissance indiquée de 1 200 à 1 400 W. Son emballage mentionne une semelle antiadhérente, une protection contre la surchauffe et une fonction d’auto-nettoyage. Le modèle présenté est blanc et gris. Suivez les consignes du fabricant et adaptez le réglage aux étiquettes des vêtements ; le débit de vapeur et les dimensions ne sont pas indiqués sur la photo fournie. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-koln-t-607-c.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='koln' AND c.slug='fers-a-repasser'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification (product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Référence constructeur','T-607-C',0),('Type','Fer à repasser',1),('Puissance','1 200–1 400 W',2),('Réservoir','180 ml',3),('Semelle','Antiadhérente',4),('Protection indiquée','Contre la surchauffe',5),('Entretien','Auto-nettoyage',6),('Coloris du visuel','Blanc et gris',7)) s(label,value,position)
)
INSERT INTO product_image (id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-koln-t-607-c.webp','Illustration — Fer à repasser Koln T-607-C · réservoir 180 ml',0 FROM added;

COMMIT;
