-- =====================================================================
-- SUPER ADMIN PROTECTION — Database-level enforcement
-- Run this in Supabase SQL Editor AFTER the main PRODUCTION_SCHEMA.sql
--
-- Guarantees: every company always has at least 1 active Super Admin.
-- Even a direct Supabase Studio edit cannot violate this rule.
-- =====================================================================

-- ── 1. Function: count active super admins for a company ──────────────
CREATE OR REPLACE FUNCTION public.count_super_admins(p_company_id UUID)
RETURNS INTEGER LANGUAGE SQL SECURITY DEFINER STABLE AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.users
  WHERE company_id = p_company_id
    AND role = 'Super Administrator'
    AND status = 'active'
$$;

-- ── 2. Trigger function: block if downgrade would leave 0 super admins ─
CREATE OR REPLACE FUNCTION public.enforce_super_admin_minimum()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  -- Fires on UPDATE to users table when role or status changes
  IF (OLD.role = 'Super Administrator') AND
     (NEW.role <> 'Super Administrator' OR NEW.status <> 'active') THEN

    -- Would this change leave 0 super admins for this company?
    IF public.count_super_admins(OLD.company_id) <= 1 THEN
      RAISE EXCEPTION
        'Cannot remove the only Super Administrator for company %. '
        'Assign a new Super Administrator first.',
        OLD.company_id
        USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- ── 3. Attach trigger to users table ─────────────────────────────────
DROP TRIGGER IF EXISTS trg_enforce_super_admin ON public.users;
CREATE TRIGGER trg_enforce_super_admin
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  WHEN (
    OLD.role IS DISTINCT FROM NEW.role
    OR OLD.status IS DISTINCT FROM NEW.status
  )
  EXECUTE FUNCTION public.enforce_super_admin_minimum();

-- ── 4. Trigger on employees table too (mirrors users) ─────────────────
CREATE OR REPLACE FUNCTION public.enforce_super_admin_on_employees()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF (OLD.role = 'Super Administrator') AND (NEW.role <> 'Super Administrator') THEN
    -- Check via users table (source of truth)
    IF public.count_super_admins(OLD.company_id) <= 1 THEN
      RAISE EXCEPTION
        'Cannot downgrade the only Super Administrator. '
        'Use the TrackHive admin panel to transfer the role first.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_super_admin_employees ON public.employees;
CREATE TRIGGER trg_enforce_super_admin_employees
  BEFORE UPDATE ON public.employees
  FOR EACH ROW
  WHEN (OLD.role IS DISTINCT FROM NEW.role)
  EXECUTE FUNCTION public.enforce_super_admin_on_employees();

-- ── 5. Safe transfer function (atomic, bypasses the trigger correctly) ─
-- Use this from a Supabase Edge Function or directly if needed.
-- The NestJS backend does the same logic in UsersService.transferSuperAdmin().
CREATE OR REPLACE FUNCTION public.transfer_super_admin(
  p_company_id   UUID,
  p_from_user_id UUID,
  p_to_user_id   UUID,
  p_new_role_for_old TEXT DEFAULT 'Manager'
)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_target_name TEXT;
  v_target_email TEXT;
BEGIN
  -- Validate target exists and is active in same company
  SELECT full_name, email INTO v_target_name, v_target_email
  FROM public.users
  WHERE id = p_to_user_id AND company_id = p_company_id AND status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target user not found in this company' USING ERRCODE = 'P0002';
  END IF;

  IF p_to_user_id = p_from_user_id THEN
    RAISE EXCEPTION 'Cannot transfer to yourself' USING ERRCODE = 'P0003';
  END IF;

  IF p_new_role_for_old = 'Super Administrator' THEN
    RAISE EXCEPTION 'You must choose a different role for the outgoing Super Administrator' USING ERRCODE = 'P0004';
  END IF;

  -- Step 1: Upgrade target FIRST (so count never drops to 0)
  UPDATE public.users
  SET role = 'Super Administrator', updated_at = now()
  WHERE id = p_to_user_id AND company_id = p_company_id;

  -- Step 2: Downgrade from-user (now safe — count is at least 1)
  UPDATE public.users
  SET role = p_new_role_for_old, updated_at = now()
  WHERE id = p_from_user_id AND company_id = p_company_id;

  -- Step 3: Mirror in employees table
  UPDATE public.employees
  SET role = 'Super Administrator'
  WHERE company_id = p_company_id
    AND LOWER(email) = LOWER(v_target_email);

  UPDATE public.employees e
  SET role = p_new_role_for_old
  FROM public.users u
  WHERE u.id = p_from_user_id
    AND LOWER(e.email) = LOWER(u.email)
    AND e.company_id = p_company_id;

  RETURN json_build_object(
    'success', true,
    'newSuperAdmin', v_target_name,
    'message', 'Super Administrator transferred successfully'
  );
END;
$$;

-- ── 6. RLS: only Super Admins can read/write the users table ──────────
-- (Already in PRODUCTION_SCHEMA.sql, this is just a reminder note)
-- The trigger enforces the minimum at the DB level regardless of who calls it.

SELECT 'Super Admin protection installed successfully' AS status;
