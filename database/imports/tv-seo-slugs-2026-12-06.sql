-- Run AFTER the title and size migrations. Keep existing product IDs, SKUs, images, stock and prices.
BEGIN;
CREATE TEMP TABLE tv_slug_changes(old_slug text PRIMARY KEY,new_slug text UNIQUE) ON COMMIT DROP;
INSERT INTO tv_slug_changes VALUES
('televiseurs-photo-104','smart-tv-elexia-55-pouces-google-tv'),
('televiseurs-photo-194','smart-tv-elexia-32-pouces-32eahd-a24'),
('televiseurs-photo-108','tv-hisense-32-pouces-a4'),
('televiseurs-photo-205','smart-tv-koln-32-pouces-kh32sm'),
('televiseurs-photo-202','smart-tv-koln-43-pouces-kh43sm'),
('televiseurs-photo-103','tv-lg-43-pouces-43lm63'),
('televiseurs-photo-195','tv-lg-43-pouces-43lm63-2'),
('televiseurs-photo-197','tv-lg-55-pouces-ua73'),
('televiseurs-photo-196','smart-tv-recson-50-pouces-0515206'),
('televiseurs-photo-203','smart-tv-recson-43-pouces-qled-0515209'),
('televiseurs-photo-106','tv-star-vision-43-pouces-515043-2'),
('televiseurs-photo-109','tv-star-vision-43-pouces-515043-3'),
('televiseurs-photo-199','smart-tv-star-vision-43-pouces-515043'),
('televiseurs-photo-105','smart-tv-star-vision-32-pouces-515032'),
('televiseurs-photo-204','smart-tv-techvision-32-pouces-qled'),
('televiseurs-photo-198','smart-tv-techvision-65-pouces-4k'),
('televiseurs-photo-193','smart-tv-venezia-32-pouces-google-tv'),
('televiseurs-photo-201','tv-venezia'),
('general-tecnomatic-led32hd2','tv-general-tecnomatic-32-pouces-led32hd2'),
('general-tecnomatic-led43fhd2s','smart-tv-general-tecnomatic-43-pouces-led43fhd2s'),
('starvision-0515018-1s','smart-tv-star-vision-32-pouces-0515018-1s'),
('starvision-0515040-40-pouces','smart-tv-star-vision-40-pouces-0515040');
-- Abort on missing products, wrong categories or slug collisions rather than silently changing unrelated data.
DO $$
BEGIN
 IF EXISTS(SELECT 1 FROM tv_slug_changes t LEFT JOIN product p ON p.slug IN (t.old_slug,t.new_slug) LEFT JOIN category c ON c.id=p.category_id GROUP BY t.old_slug HAVING count(p.id)<>1 OR count(*) FILTER (WHERE c.slug='televiseurs')<>1) THEN
  RAISE EXCEPTION 'TV slug migration: missing product, incorrect category or conflicting slug';
 END IF;
END $$;
UPDATE product p SET slug=t.new_slug FROM tv_slug_changes t,category c
WHERE p.slug=t.old_slug AND p.category_id=c.id AND c.slug='televiseurs';
SELECT t.old_slug,p.slug AS new_slug,p.name FROM tv_slug_changes t JOIN product p ON p.slug=t.new_slug ORDER BY p.slug;
COMMIT;
