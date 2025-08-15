-- Create function to get next sort order for a category
CREATE OR REPLACE FUNCTION get_next_sop_sort_order(p_category_id uuid)
RETURNS integer AS $$
DECLARE
  v_next_order integer;
BEGIN
  SELECT COALESCE(MAX(sort_order), 0) + 1
  INTO v_next_order
  FROM sops
  WHERE category_id = p_category_id;
  
  RETURN v_next_order;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically set sort_order
CREATE OR REPLACE FUNCTION set_sop_sort_order()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sort_order IS NULL THEN
    NEW.sort_order = get_next_sop_sort_order(NEW.category_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS set_sop_sort_order_trigger ON sops;

-- Create trigger
CREATE TRIGGER set_sop_sort_order_trigger
  BEFORE INSERT ON sops
  FOR EACH ROW
  EXECUTE FUNCTION set_sop_sort_order();