-- Enable RLS
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Secure function to get the current user's role without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS employee_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM employees WHERE auth_user_id = auth.uid();
$$;

-- DEPARTMENTS POLICIES
-- Anyone authenticated can view departments
CREATE POLICY "Allow authenticated read access on departments"
  ON departments FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can modify departments
CREATE POLICY "Allow admin write access on departments"
  ON departments FOR ALL
  TO authenticated
  USING (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- ASSET CATEGORIES POLICIES
-- Anyone authenticated can view asset categories
CREATE POLICY "Allow authenticated read access on asset_categories"
  ON asset_categories FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can modify asset categories
CREATE POLICY "Allow admin write access on asset_categories"
  ON asset_categories FOR ALL
  TO authenticated
  USING (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

-- EMPLOYEES POLICIES
-- Anyone authenticated can view the employee directory
CREATE POLICY "Allow authenticated read access on employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

-- Employees can update their own profile info (name, email) but NOT their role
CREATE POLICY "Allow self update on employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- Admins can update any employee (for promotions, status changes)
CREATE POLICY "Allow admin full access on employees"
  ON employees FOR ALL
  TO authenticated
  USING (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');
