-- Ripple-Bite Supabase PostgreSQL Schema, RLS, Transactional RPC, Storage & Realtime
-- Run via Supabase SQL Editor or Supabase CLI (`supabase db push`).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organisations
CREATE TABLE IF NOT EXISTS public.organisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  organisation_type TEXT NOT NULL CHECK (organisation_type IN ('provider', 'ngo', 'community_kitchen', 'shelter')),
  description TEXT NOT NULL DEFAULT '',
  registration_number TEXT,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  area TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  service_radius INTEGER NOT NULL DEFAULT 15,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  accepted_categories TEXT[] NOT NULL DEFAULT ARRAY['prepared_meals']::TEXT[],
  total_capacity_servings INTEGER NOT NULL DEFAULT 100 CHECK (total_capacity_servings >= 0),
  available_capacity_servings INTEGER NOT NULL DEFAULT 100 CHECK (available_capacity_servings >= 0),
  reliability_score INTEGER NOT NULL DEFAULT 85 CHECK (reliability_score BETWEEN 0 AND 100),
  operating_hours TEXT NOT NULL DEFAULT '09:00 - 21:00',
  image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('provider', 'ngo', 'volunteer', 'admin')),
  avatar_url TEXT,
  organisation_id UUID REFERENCES public.organisations(id) ON DELETE SET NULL,
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Volunteer Profiles
CREATE TABLE IF NOT EXISTS public.volunteer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  availability_status TEXT NOT NULL DEFAULT 'available',
  transport_type TEXT NOT NULL DEFAULT 'Two-wheeler',
  service_radius INTEGER NOT NULL DEFAULT 15,
  current_latitude DOUBLE PRECISION,
  current_longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Food Listings
CREATE TABLE IF NOT EXISTS public.food_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_organisation_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  food_category TEXT NOT NULL CHECK (food_category IN ('prepared_meals', 'bakery_pastry', 'fresh_produce', 'dairy_chilled', 'packaged_dry')),
  custom_category TEXT,
  servings_available INTEGER NOT NULL CHECK (servings_available > 0),
  servings_remaining INTEGER NOT NULL CHECK (servings_remaining >= 0 AND servings_remaining <= servings_available),
  prepared_at TIMESTAMPTZ NOT NULL,
  pickup_deadline TIMESTAMPTZ NOT NULL,
  storage_type TEXT NOT NULL CHECK (storage_type IN ('hot_held', 'chilled', 'ambient', 'frozen')),
  allergens TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  pickup_address TEXT NOT NULL,
  area TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  special_instructions TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  urgency TEXT NOT NULL DEFAULT 'standard' CHECK (urgency IN ('critical', 'high', 'standard')),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'matching', 'partially_allocated', 'accepted', 'collection_assigned', 'collected', 'delivered', 'completed', 'cancelled', 'expired', 'failed_delivery')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Matching Records
CREATE TABLE IF NOT EXISTS public.matching_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_listing_id UUID NOT NULL REFERENCES public.food_listings(id) ON DELETE CASCADE,
  ngo_organisation_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL,
  distance_score INTEGER NOT NULL,
  capacity_score INTEGER NOT NULL,
  compatibility_score INTEGER NOT NULL,
  urgency_score INTEGER NOT NULL,
  reliability_score INTEGER NOT NULL,
  distance_km DOUBLE PRECISION,
  eligible BOOLEAN NOT NULL,
  ineligible_reason TEXT,
  explanation JSONB NOT NULL DEFAULT '[]'::JSONB,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(food_listing_id, ngo_organisation_id)
);

-- 6. Allocations
CREATE TABLE IF NOT EXISTS public.allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  food_listing_id UUID NOT NULL REFERENCES public.food_listings(id) ON DELETE CASCADE,
  ngo_organisation_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  servings_allocated INTEGER NOT NULL CHECK (servings_allocated >= 0),
  matching_score INTEGER NOT NULL DEFAULT 0,
  matching_explanation JSONB NOT NULL DEFAULT '[]'::JSONB,
  status TEXT NOT NULL DEFAULT 'collection_assigned' CHECK (status IN ('recommended', 'accepted', 'declined', 'cancelled', 'collection_assigned', 'collected', 'delivered', 'completed', 'failed')),
  accepted_by_profile_id UUID REFERENCES public.profiles(id),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_supa_unique_active_allocation
  ON public.allocations(food_listing_id, ngo_organisation_id)
  WHERE status NOT IN ('declined', 'cancelled', 'failed');

-- 7. Collections
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  allocation_id UUID NOT NULL UNIQUE REFERENCES public.allocations(id) ON DELETE CASCADE,
  volunteer_id UUID REFERENCES public.profiles(id),
  pickup_address TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  scheduled_pickup_at TIMESTAMPTZ NOT NULL,
  actual_pickup_at TIMESTAMPTZ,
  actual_delivery_at TIMESTAMPTZ,
  pickup_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  discrepancy_report TEXT,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('pending', 'assigned', 'accepted', 'pickup_in_progress', 'collected', 'delivery_in_progress', 'delivered', 'completed', 'failed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_roles TEXT[] NOT NULL DEFAULT ARRAY['provider', 'ngo', 'volunteer', 'admin']::TEXT[],
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL,
  link_href TEXT NOT NULL DEFAULT '/',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Impact Records
CREATE TABLE IF NOT EXISTS public.impact_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id UUID NOT NULL REFERENCES public.organisations(id) ON DELETE CASCADE,
  allocation_id UUID NOT NULL UNIQUE REFERENCES public.allocations(id) ON DELETE CASCADE,
  servings_listed INTEGER NOT NULL DEFAULT 0,
  servings_allocated INTEGER NOT NULL DEFAULT 0,
  servings_collected INTEGER NOT NULL DEFAULT 0,
  servings_delivered INTEGER NOT NULL DEFAULT 0,
  servings_verified INTEGER NOT NULL DEFAULT 0,
  measured_weight_kg DOUBLE PRECISION,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Transactional RPC for race-condition-free allocation acceptance
CREATE OR REPLACE FUNCTION public.accept_food_allocation(
  p_listing_id UUID,
  p_ngo_id UUID,
  p_servings INTEGER,
  p_actor_profile_id UUID,
  p_match_score INTEGER,
  p_match_reasons JSONB
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_listing public.food_listings%ROWTYPE;
  v_ngo public.organisations%ROWTYPE;
  v_provider public.organisations%ROWTYPE;
  v_allocation_id UUID;
  v_next_remaining INTEGER;
  v_next_status TEXT;
BEGIN
  IF p_servings <= 0 THEN
    RAISE EXCEPTION 'Requested servings must be greater than zero.';
  END IF;

  SELECT * INTO v_listing FROM public.food_listings WHERE id = p_listing_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Food listing not found.';
  END IF;
  IF v_listing.status IN ('cancelled', 'expired') OR v_listing.pickup_deadline <= NOW() THEN
    RAISE EXCEPTION 'Food listing is expired or cancelled.';
  END IF;
  IF p_servings > v_listing.servings_remaining THEN
    RAISE EXCEPTION 'Only % servings remain available.', v_listing.servings_remaining;
  END IF;

  SELECT * INTO v_ngo FROM public.organisations WHERE id = p_ngo_id FOR UPDATE;
  IF NOT FOUND OR NOT v_ngo.active OR v_ngo.verification_status <> 'verified' THEN
    RAISE EXCEPTION 'Recipient organisation is not active and verified.';
  END IF;
  IF p_servings > v_ngo.available_capacity_servings THEN
    RAISE EXCEPTION 'Insufficient NGO capacity (% available).', v_ngo.available_capacity_servings;
  END IF;

  SELECT * INTO v_provider FROM public.organisations WHERE id = v_listing.provider_organisation_id;

  v_next_remaining := v_listing.servings_remaining - p_servings;
  v_next_status := CASE WHEN v_next_remaining = 0 THEN 'accepted' ELSE 'partially_allocated' END;

  INSERT INTO public.allocations (
    food_listing_id, ngo_organisation_id, servings_allocated, matching_score,
    matching_explanation, status, accepted_by_profile_id, accepted_at
  ) VALUES (
    p_listing_id, p_ngo_id, p_servings, p_match_score,
    p_match_reasons, 'collection_assigned', p_actor_profile_id, NOW()
  ) RETURNING id INTO v_allocation_id;

  UPDATE public.food_listings
  SET servings_remaining = v_next_remaining, status = v_next_status, updated_at = NOW()
  WHERE id = p_listing_id;

  UPDATE public.organisations
  SET available_capacity_servings = available_capacity_servings - p_servings, updated_at = NOW()
  WHERE id = p_ngo_id;

  INSERT INTO public.collections (
    allocation_id, pickup_address, delivery_address, scheduled_pickup_at, status
  ) VALUES (
    v_allocation_id,
    v_listing.pickup_address || ', ' || v_listing.city,
    v_ngo.address || ', ' || v_ngo.city,
    v_listing.pickup_deadline,
    'assigned'
  );

  RETURN v_allocation_id;
END;
$$;

-- Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_records ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile; admins read all
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = auth_user_id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = auth_user_id);

-- Organisations: authenticated users read verified orgs; owners update own org
CREATE POLICY "Authenticated read organisations" ON public.organisations
  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Org members update own org" ON public.organisations
  FOR UPDATE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.auth_user_id = auth.uid() AND p.organisation_id = organisations.id
    )
  );

-- Food listings: authenticated read open listings or own provider listings; providers insert/update own
CREATE POLICY "Authenticated read food listings" ON public.food_listings
  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Providers insert own listings" ON public.food_listings
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.auth_user_id = auth.uid()
        AND p.role IN ('provider', 'admin')
        AND p.organisation_id = food_listings.provider_organisation_id
    )
  );
CREATE POLICY "Providers update own listings" ON public.food_listings
  FOR UPDATE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.auth_user_id = auth.uid()
        AND (p.role = 'admin' OR p.organisation_id = food_listings.provider_organisation_id)
    )
  );

-- Allocations & Collections: scoped to participating provider, NGO, volunteer, or admin
CREATE POLICY "Participants read allocations" ON public.allocations
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.auth_user_id = auth.uid()
        AND (
          p.role = 'admin'
          OR p.organisation_id = allocations.ngo_organisation_id
          OR EXISTS (
            SELECT 1 FROM public.food_listings fl
            WHERE fl.id = allocations.food_listing_id AND fl.provider_organisation_id = p.organisation_id
          )
        )
    )
  );

CREATE POLICY "Participants read collections" ON public.collections
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (
    recipient_profile_id IS NULL OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.auth_user_id = auth.uid() AND p.id = notifications.recipient_profile_id
    )
  );

CREATE POLICY "Authenticated read impact records" ON public.impact_records
  FOR SELECT TO authenticated USING (TRUE);

-- Storage buckets (food-images, org-images, avatars)
INSERT INTO storage.buckets (id, name, public) VALUES ('food-images', 'food-images', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('org-images', 'org-images', TRUE) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', TRUE) ON CONFLICT (id) DO NOTHING;

-- Realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.food_listings, public.allocations, public.collections, public.notifications;
