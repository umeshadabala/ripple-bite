-- Migration 004: Persisted onboarding state for newly registered accounts

ALTER TABLE users ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 1;
