-- Correct only legacy MK-520-MD media/text; preserve uploaded replacements and prices/stock.
BEGIN;
UPDATE product SET image_key='/images/catalogue-sourced/koln-mk-520-md-complete-set-v2.webp' WHERE slug='machines-a-cafe-photo-069' AND image_key='/images/catalogue-sourced/retouched-real-069-v1.webp';
UPDATE product_image SET image_url='/images/catalogue-sourced/koln-mk-520-md-complete-set-v2.webp',alt_text='Ensemble Koln MK-520-MD — machine et broyeur séparé' WHERE product_id IN (SELECT id FROM product WHERE slug='machines-a-cafe-photo-069') AND image_url='/images/catalogue-sourced/retouched-real-069-v1.webp' AND NOT EXISTS(SELECT 1 FROM product_image i WHERE i.product_id=product_image.product_id AND i.image_url='/images/catalogue-sourced/koln-mk-520-md-complete-set-v2.webp');
UPDATE product SET description=replace(description,'Broyeur à grains intégré','Broyeur à grains séparé') WHERE slug='machines-a-cafe-photo-069';
UPDATE product_specification SET value='Broyeur à grains séparé, préparation de deux cafés' WHERE product_id IN (SELECT id FROM product WHERE slug='machines-a-cafe-photo-069') AND label='Fonction indiquée' AND value='Broyeur à grains intégré, préparation de deux cafés';
COMMIT;
