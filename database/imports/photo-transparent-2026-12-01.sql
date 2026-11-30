-- Apply after copying the new assets to the production host. Does not touch prices, stocks or descriptions.
BEGIN;
CREATE TEMP TABLE photo_replace(old_url text PRIMARY KEY,new_url text NOT NULL) ON COMMIT DROP;
INSERT INTO photo_replace VALUES
('/images/catalogue-professional/itimat-i60ttfl.jpg','/images/catalogue-professional/itimat-i60ttfl.webp'),
('/images/catalogue-professional/goldenstar-xpb105-0690.jpg','/images/catalogue-professional/goldenstar-xpb105-0690.webp'),
('/images/catalogue-professional/hisense-32a4k.jpg','/images/catalogue-professional/hisense-32a4k.webp'),
('/images/catalogue-professional/lg-43lm6300.jpg','/images/catalogue-professional/lg-43lm6300.webp'),
('/images/catalogue-professional/lg-55ua73.jpeg','/images/catalogue-professional/lg-55ua73.webp');
UPDATE product p SET image_key=r.new_url FROM photo_replace r WHERE p.image_key=r.old_url;
UPDATE product_image i SET image_url=r.new_url FROM photo_replace r WHERE i.image_url=r.old_url AND NOT EXISTS (SELECT 1 FROM product_image j WHERE j.product_id=i.product_id AND j.image_url=r.new_url);
COMMIT;
