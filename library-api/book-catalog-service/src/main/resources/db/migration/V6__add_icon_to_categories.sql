ALTER TABLE categories ADD COLUMN icon VARCHAR(255);

UPDATE categories SET icon = 'terminal' WHERE name ILIKE '%Science%' OR name ILIKE '%Computer%';
UPDATE categories SET icon = 'psychology' WHERE name ILIKE '%Intelligence%' OR name ILIKE '%AI%';
UPDATE categories SET icon = 'architecture' WHERE name ILIKE '%Engineering%' OR name ILIKE '%Technology%';
UPDATE categories SET icon = 'history_edu' WHERE name ILIKE '%Philosophy%' OR name ILIKE '%History%';
UPDATE categories SET icon = 'biotech' WHERE name ILIKE '%Natural%' OR name ILIKE '%Biology%';
UPDATE categories SET icon = 'auto_stories' WHERE icon IS NULL;
