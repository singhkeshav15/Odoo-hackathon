-- ============================================================
-- AssetFlow Demo Seed Script
-- Run this entire script in your Supabase SQL Editor.
-- Safe to re-run — it cleans up previous seed data first.
-- ============================================================

-- ── 0. CLEANUP (idempotent) ──────────────────────────────────────────────────
DELETE FROM audit_items      WHERE audit_cycle_id IN (SELECT id FROM audit_cycles WHERE scope_location = '__demo__');
DELETE FROM audit_cycles     WHERE scope_location = '__demo__';
DELETE FROM bookings          WHERE resource_asset_id IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%');
DELETE FROM transfer_requests WHERE asset_id          IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%');
DELETE FROM maintenance_requests WHERE asset_id       IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%');
DELETE FROM allocations       WHERE asset_id          IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%');
DELETE FROM activity_logs     WHERE details::text LIKE '%demo.assetflow%' OR details::text LIKE '%DEMO-%';
DELETE FROM assets            WHERE asset_tag LIKE 'DEMO-%';
DELETE FROM asset_categories  WHERE name LIKE '%(Demo)';
DELETE FROM departments       WHERE name LIKE '%(Demo)';
DELETE FROM employees         WHERE email LIKE '%@demo.assetflow';


-- ── 1. DEPARTMENTS (with hierarchy) ─────────────────────────────────────────
INSERT INTO departments (id, name, parent_department_id, head_employee_id, status) VALUES
  ('11111111-0001-0000-0000-000000000000', 'Engineering (Demo)',    NULL,                                    NULL, 'active'),
  ('11111111-0002-0000-0000-000000000000', 'Human Resources (Demo)',NULL,                                    NULL, 'active'),
  ('11111111-0003-0000-0000-000000000000', 'Frontend (Demo)',       '11111111-0001-0000-0000-000000000000', NULL, 'active'),
  ('11111111-0004-0000-0000-000000000000', 'Backend (Demo)',        '11111111-0001-0000-0000-000000000000', NULL, 'active');


-- ── 2. ASSET CATEGORIES ──────────────────────────────────────────────────────
INSERT INTO asset_categories (id, name, custom_fields) VALUES
  ('22222222-0001-0000-0000-000000000000', 'Laptops (Demo)',       '[{"name":"Warranty (months)","type":"number"},{"name":"Brand","type":"text"}]'),
  ('22222222-0002-0000-0000-000000000000', 'Mobile Phones (Demo)', '[{"name":"IMEI","type":"text"},{"name":"Network","type":"text"}]'),
  ('22222222-0003-0000-0000-000000000000', 'Meeting Rooms (Demo)', '[]'),
  ('22222222-0004-0000-0000-000000000000', 'Monitors (Demo)',      '[{"name":"Size (inch)","type":"number"},{"name":"Resolution","type":"text"}]');


-- ── 3. DEMO EMPLOYEES (auth_user_id = NULL — display-only personas) ──────────
-- These are personas for the demo narrative. They cannot log in.
-- Your real admin account (promoted earlier) is the one doing the demoing.
INSERT INTO employees (id, auth_user_id, name, email, department_id, role, status) VALUES
  ('33333333-0001-0000-0000-000000000000', NULL, 'Priya Sharma', 'priya@demo.assetflow', '11111111-0003-0000-0000-000000000000', 'employee',      'active'),
  ('33333333-0002-0000-0000-000000000000', NULL, 'Raj Mehta',    'raj@demo.assetflow',   '11111111-0004-0000-0000-000000000000', 'employee',      'active'),
  ('33333333-0003-0000-0000-000000000000', NULL, 'Meera Nair',   'meera@demo.assetflow', '11111111-0002-0000-0000-000000000000', 'dept_head',     'active'),
  ('33333333-0004-0000-0000-000000000000', NULL, 'Arjun Singh',  'arjun@demo.assetflow', '11111111-0001-0000-0000-000000000000', 'asset_manager', 'active');

-- Set department heads
UPDATE departments SET head_employee_id = '33333333-0003-0000-0000-000000000000'
  WHERE id = '11111111-0002-0000-0000-000000000000'; -- Meera heads HR
UPDATE departments SET head_employee_id = '33333333-0004-0000-0000-000000000000'
  WHERE id = '11111111-0001-0000-0000-000000000000'; -- Arjun heads Engineering


-- ── 4. ASSETS ────────────────────────────────────────────────────────────────
INSERT INTO assets (id, name, category_id, asset_tag, serial_number, acquisition_date, acquisition_cost, condition, location, status, is_bookable, custom_field_values) VALUES
  -- 4a. The contested laptop — Priya holds it; Raj will try to grab it
  ('44444444-0001-0000-0000-000000000000',
   'MacBook Pro 14" (Priya)',
   '22222222-0001-0000-0000-000000000000',
   'DEMO-LAP-001', 'C02XL0LAJGH8', '2024-01-15', 145000,
   'good', 'Floor 2 - Desk 14', 'allocated', false,
   '{"Warranty (months)": 24, "Brand": "Apple"}'),

  -- 4b. Available laptop Raj can actually get
  ('44444444-0002-0000-0000-000000000000',
   'Dell XPS 15',
   '22222222-0001-0000-0000-000000000000',
   'DEMO-LAP-002', 'DXPS15-2024-007', '2024-03-10', 112000,
   'good', 'Storage Room B', 'available', false,
   '{"Warranty (months)": 12, "Brand": "Dell"}'),

  -- 4c. Bookable meeting room — has the 9–10 AM slot taken
  ('44444444-0003-0000-0000-000000000000',
   'Conference Room Alpha',
   '22222222-0003-0000-0000-000000000000',
   'DEMO-ROOM-001', NULL, '2022-06-01', 0,
   'good', 'Floor 1 - Wing A', 'available', true,
   '{}'),

  -- 4d. Under maintenance — good for maintenance demo
  ('44444444-0004-0000-0000-000000000000',
   'HP LaserJet Printer',
   '22222222-0001-0000-0000-000000000000',
   'DEMO-PRN-001', 'HPLJ-MFP-2341', '2023-05-20', 38000,
   'fair', 'Floor 3 - Print Bay', 'under_maintenance', false,
   '{}'),

  -- 4e. Retired asset
  ('44444444-0005-0000-0000-000000000000',
   'MacBook Air 2019',
   '22222222-0001-0000-0000-000000000000',
   'DEMO-LAP-003', 'C02WK1XAJGH0', '2019-08-01', 95000,
   'poor', 'Storage Room A', 'retired', false,
   '{"Warranty (months)": 0, "Brand": "Apple"}'),

  -- 4f. Mobile phone — allocated with an OVERDUE return date
  ('44444444-0006-0000-0000-000000000000',
   'iPhone 15 Pro',
   '22222222-0002-0000-0000-000000000000',
   'DEMO-PHN-001', 'IMEI-358234-56789-1', '2024-02-14', 134900,
   'good', 'Floor 2 - Desk 22', 'allocated', false,
   '{"IMEI": "358234567891234", "Network": "Jio"}'),

  -- 4g. 27" Monitor — available
  ('44444444-0007-0000-0000-000000000000',
   'LG 27" 4K Monitor',
   '22222222-0004-0000-0000-000000000000',
   'DEMO-MON-001', 'LG27UK850-2024', '2024-04-01', 42000,
   'excellent', 'Floor 2 - Desk 14', 'available', false,
   '{"Size (inch)": 27, "Resolution": "3840x2160"}');


-- ── 5. ALLOCATIONS ───────────────────────────────────────────────────────────

-- 5a. Priya's active allocation (the "contested" asset — no return date set)
INSERT INTO allocations (id, asset_id, employee_id, department_id, allocated_at, expected_return_date, status) VALUES
  ('55555555-0001-0000-0000-000000000000',
   '44444444-0001-0000-0000-000000000000',  -- MacBook Pro (Priya)
   '33333333-0001-0000-0000-000000000000',  -- Priya
   '11111111-0003-0000-0000-000000000000',  -- Frontend
   NOW() - INTERVAL '45 days',
   NULL,
   'active');

-- 5b. Overdue allocation — Meera's iPhone, return was due 30 days ago
INSERT INTO allocations (id, asset_id, employee_id, department_id, allocated_at, expected_return_date, status) VALUES
  ('55555555-0002-0000-0000-000000000000',
   '44444444-0006-0000-0000-000000000000',  -- iPhone 15 Pro
   '33333333-0003-0000-0000-000000000000',  -- Meera
   '11111111-0002-0000-0000-000000000000',  -- HR
   NOW() - INTERVAL '90 days',
   (CURRENT_DATE - INTERVAL '30 days')::timestamptz,
   'active');


-- ── 6. BOOKINGS ──────────────────────────────────────────────────────────────
-- The existing 9:00–10:00 slot that will block a 9:30–10:30 request
-- Using today's date so it shows as "ongoing" or "upcoming" during the demo.

INSERT INTO bookings (id, resource_asset_id, booked_by_employee_id, start_time, end_time, status) VALUES
  -- THE BLOCKING BOOKING: 9:00 AM – 10:00 AM today
  ('66666666-0001-0000-0000-000000000000',
   '44444444-0003-0000-0000-000000000000',  -- Conference Room Alpha
   '33333333-0001-0000-0000-000000000000',  -- Priya booked it
   (CURRENT_DATE + TIME '09:00:00')::timestamptz,
   (CURRENT_DATE + TIME '10:00:00')::timestamptz,
   'upcoming'),

  -- OVERDUE BOOKING — yesterday, never marked completed (for dashboard overdue display)
  ('66666666-0002-0000-0000-000000000000',
   '44444444-0003-0000-0000-000000000000',  -- same room
   '33333333-0002-0000-0000-000000000000',  -- Raj
   (CURRENT_DATE - INTERVAL '1 day' + TIME '14:00:00')::timestamptz,
   (CURRENT_DATE - INTERVAL '1 day' + TIME '15:00:00')::timestamptz,
   'ongoing');  -- still "ongoing" = overdue, was never closed


-- ── 7. MAINTENANCE REQUEST ───────────────────────────────────────────────────
-- Printer is under maintenance — show an approved request with a resolved pending
INSERT INTO maintenance_requests (id, asset_id, raised_by_employee_id, issue_description, priority, status, approved_by, resolved_at) VALUES
  ('77777777-0001-0000-0000-000000000000',
   '44444444-0004-0000-0000-000000000000',  -- HP Printer
   '33333333-0001-0000-0000-000000000000',  -- Raised by Priya
   'Paper jam and toner leak — needs professional servicing. Print quality severely degraded.',
   'high',
   'approved',
   '33333333-0004-0000-0000-000000000000',  -- Approved by Arjun
   NULL);


-- ── 8. SEED ACTIVITY LOGS ────────────────────────────────────────────────────
INSERT INTO activity_logs (actor_employee_id, action, entity_type, entity_id, details) VALUES
  ('33333333-0004-0000-0000-000000000000', 'asset_allocated',       'allocations',           '55555555-0001-0000-0000-000000000000', '{"asset": "MacBook Pro 14\"", "to": "Priya Sharma"}'),
  ('33333333-0004-0000-0000-000000000000', 'asset_allocated',       'allocations',           '55555555-0002-0000-0000-000000000000', '{"asset": "iPhone 15 Pro", "to": "Meera Nair"}'),
  ('33333333-0001-0000-0000-000000000000', 'maintenance_raised',    'maintenance_requests',  '77777777-0001-0000-0000-000000000000', '{"asset": "HP LaserJet Printer", "priority": "high"}'),
  ('33333333-0004-0000-0000-000000000000', 'maintenance_approved',  'maintenance_requests',  '77777777-0001-0000-0000-000000000000', '{"asset": "HP LaserJet Printer"}'),
  ('33333333-0001-0000-0000-000000000000', 'booking_created',       'bookings',              '66666666-0001-0000-0000-000000000000', '{"room": "Conference Room Alpha", "slot": "09:00–10:00"}'),
  ('33333333-0002-0000-0000-000000000000', 'booking_created',       'bookings',              '66666666-0002-0000-0000-000000000000', '{"room": "Conference Room Alpha", "slot": "14:00–15:00 yesterday"}');


-- ── 9. VERIFY ────────────────────────────────────────────────────────────────
SELECT 'departments' AS tbl, COUNT(*) FROM departments WHERE name LIKE '%(Demo)'
UNION ALL
SELECT 'employees',         COUNT(*) FROM employees         WHERE email LIKE '%@demo.assetflow'
UNION ALL
SELECT 'assets',            COUNT(*) FROM assets            WHERE asset_tag LIKE 'DEMO-%'
UNION ALL
SELECT 'allocations',       COUNT(*) FROM allocations       WHERE asset_id IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%')
UNION ALL
SELECT 'bookings',          COUNT(*) FROM bookings          WHERE resource_asset_id IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%')
UNION ALL
SELECT 'maintenance',       COUNT(*) FROM maintenance_requests WHERE asset_id IN (SELECT id FROM assets WHERE asset_tag LIKE 'DEMO-%');
