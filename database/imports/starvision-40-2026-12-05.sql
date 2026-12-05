-- Add only the StarVision 40-inch TV; preserve existing records and admin edits.
BEGIN;
INSERT INTO brand(id,slug,name) VALUES ('star-vision','star-vision','Star Vision') ON CONFLICT DO NOTHING;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM category WHERE slug='televiseurs') THEN RAISE EXCEPTION 'Required TV category is missing'; END IF; END $$;
WITH added AS (
 INSERT INTO product(id,slug,sku,name,description,image_key,brand_id,category_id,status)
 SELECT 'CAT-starvision-0515040-40-pouces','starvision-0515040-40-pouces','0515040','Smart TV StarVision 0515040 · 40 pouces','La Smart TV StarVision 0515040 possède un écran de 40 pouces. Son emballage indique une connexion Wi-Fi intégrée et un design à bordures fines. La définition exacte reste à confirmer : la photo présente à la fois le symbole FHD et la mention HD Ready. La version du système, les connecteurs, la consommation électrique et les conditions de garantie sont à vérifier auprès d’Aura Volt avant commande. Visuel illustratif reconstitué à partir de l’emballage ; confirmez la finition du produit avant commande.','/images/catalogue-sourced/illustration-starvision-0515040-40-pouces.webp',b.id,c.id,'published' FROM brand b CROSS JOIN category c WHERE b.slug='star-vision' AND c.slug='televiseurs'
 ON CONFLICT DO NOTHING RETURNING id
), specs AS (
 INSERT INTO product_specification(product_id,label,value,display_order)
 SELECT a.id,s.label,s.value,s.position FROM added a CROSS JOIN (VALUES ('Référence constructeur','0515040',0),('Diagonale','40 pouces',1),('Type','Smart TV',2),('Connexion indiquée','Wi-Fi intégré',3),('Design indiqué','Frameless — bordures fines',4),('Définition exacte','À confirmer — symbole FHD et mention HD Ready sur l’emballage',5)) s(label,value,position)
)
INSERT INTO product_image(id,product_id,image_url,alt_text,display_order)
SELECT id||'-image-1',id,'/images/catalogue-sourced/illustration-starvision-0515040-40-pouces.webp','Illustration — Smart TV StarVision 0515040 40 pouces',0 FROM added;
COMMIT;
