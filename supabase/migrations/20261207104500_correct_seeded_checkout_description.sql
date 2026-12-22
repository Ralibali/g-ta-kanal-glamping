-- Keep any descriptions the host has written since the original seed.
UPDATE public.addons
SET description_sv = 'Stanna kvar till kl. 12.00 på avresedagen.'
WHERE slug = 'late_checkout'
  AND description_sv = 'Stanna kvar till klockan tolv istället för tio.';

UPDATE public.addons
SET description_en = 'Stay until noon on your departure day.'
WHERE slug = 'late_checkout'
  AND description_en = 'Stay until noon instead of 10:00.';
