-- Run on the existing catalogue after the storefront assets have been deployed.
-- Only the two products inserted by this transaction receive specifications and images.
BEGIN;

INSERT INTO brand (id, slug, name)
VALUES ('general-tecnomatic', 'general-tecnomatic', 'General Tecnomatic')
ON CONFLICT (slug) DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM category WHERE slug = 'televiseurs') THEN
        RAISE EXCEPTION 'La catégorie televiseurs doit exister avant cet import.';
    END IF;
END $$;

WITH incoming (slug, sku, name, description, image_url, alt_text) AS (
    VALUES
    ('general-tecnomatic-led32hd2', 'LED32HD2', 'TV LED General Tecnomatic LED32HD2 · 32 pouces HD', 'Le téléviseur General Tecnomatic LED32HD2 possède un écran LED de 32 pouces HD Ready (1366 × 768 pixels) à bordures fines. La prise HDMI permet de raccorder un décodeur ou une console. Le carton indique aussi un port USB 2.0 et la réception TNT et satellite via DVB-T2 et DVB-S2. Visuel illustratif réalisé à partir de l’emballage.', '/images/catalogue-sourced/illustration-general-tecnomatic-led32hd2.webp', 'Illustration du téléviseur General Tecnomatic LED32HD2'),
    ('general-tecnomatic-led43fhd2s', 'LED43FHD2S', 'Smart TV General Tecnomatic LED43FHD2S · 43 pouces Full HD', 'Le General Tecnomatic LED43FHD2S est un téléviseur connecté de 43 pouces Full HD (1920 × 1080 pixels) avec un écran 16:9 à bordures fines. Son emballage indique Android 14 et Miracast pour la recopie d’écran depuis un appareil compatible. Les entrées HDMI et USB 2.0 permettent de brancher une source vidéo ou un support USB. La puissance indiquée est de 75 W. Visuel illustratif réalisé à partir de l’emballage.', '/images/catalogue-sourced/illustration-general-tecnomatic-led43fhd2s.webp', 'Illustration du téléviseur General Tecnomatic LED43FHD2S')
), specs (slug, label, value) AS (
    VALUES
    ('general-tecnomatic-led32hd2', 'Référence constructeur', 'LED32HD2'),
    ('general-tecnomatic-led32hd2', 'Diagonale', '32 pouces'),
    ('general-tecnomatic-led32hd2', 'Définition', 'HD Ready · 1366 × 768 pixels'),
    ('general-tecnomatic-led32hd2', 'Écran', 'LED à bordures fines'),
    ('general-tecnomatic-led32hd2', 'Connectique', 'HDMI, USB 2.0'),
    ('general-tecnomatic-led32hd2', 'Réception TV', 'DVB-T2 et DVB-S2'),
    ('general-tecnomatic-led43fhd2s', 'Référence constructeur', 'LED43FHD2S'),
    ('general-tecnomatic-led43fhd2s', 'Diagonale', '43 pouces'),
    ('general-tecnomatic-led43fhd2s', 'Définition', 'Full HD · 1920 × 1080 pixels'),
    ('general-tecnomatic-led43fhd2s', 'Écran', '16:9 à bordures fines'),
    ('general-tecnomatic-led43fhd2s', 'Système indiqué', 'Android 14'),
    ('general-tecnomatic-led43fhd2s', 'Partage d’écran', 'Miracast'),
    ('general-tecnomatic-led43fhd2s', 'Connectique', 'HDMI, USB 2.0'),
    ('general-tecnomatic-led43fhd2s', 'Puissance électrique indiquée', '75 W')
), inserted_products AS (
    INSERT INTO product (id, slug, sku, name, description, image_key, brand_id, category_id, status)
    SELECT 'CAT-' || i.slug, i.slug, i.sku, i.name, i.description, i.image_url, b.id, c.id, 'published'
    FROM incoming i
    CROSS JOIN brand b
    CROSS JOIN category c
    WHERE b.slug = 'general-tecnomatic' AND c.slug = 'televiseurs'
    ON CONFLICT DO NOTHING
    RETURNING id, slug
), inserted_specs AS (
    INSERT INTO product_specification (product_id, label, value, display_order)
    SELECT p.id, s.label, s.value,
           (ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY CASE WHEN s.label = 'Référence constructeur' THEN 0 ELSE 1 END, s.label) - 1)::integer
    FROM inserted_products p
    JOIN specs s USING (slug)
)
INSERT INTO product_image (id, product_id, image_url, alt_text, display_order)
SELECT p.id || '-image-1', p.id, i.image_url, i.alt_text, 0
FROM inserted_products p
JOIN incoming i USING (slug);

COMMIT;
