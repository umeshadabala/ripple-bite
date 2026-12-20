-- Migration 002: Custom donation fields and user/volunteer profile attributes

ALTER TABLE donations ADD COLUMN custom_category TEXT;
ALTER TABLE donations ADD COLUMN pickup_instructions TEXT NOT NULL DEFAULT '';

ALTER TABLE users ADD COLUMN address TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN area TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN city TEXT NOT NULL DEFAULT 'Bengaluru';
ALTER TABLE users ADD COLUMN availability TEXT NOT NULL DEFAULT 'Flexible';
ALTER TABLE users ADD COLUMN preferred_radius_km INTEGER NOT NULL DEFAULT 15;
ALTER TABLE users ADD COLUMN vehicle_info TEXT NOT NULL DEFAULT '';
