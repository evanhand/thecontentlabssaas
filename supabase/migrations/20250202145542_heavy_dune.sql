/*
  # Add sort order to SOPs

  1. Changes
    - Add sort_order column to sops table
    - Update existing records with sequential sort order
    - Add function to update sort orders
*/

-- Add sort_order column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'sops' AND column_name = 'sort_order'
  ) THEN
    ALTER TABLE sops ADD COLUMN sort_order integer;
    
    -- Update existing records with sequential sort order within each category
    WITH numbered_sops AS (
      SELECT id, category_id, ROW_NUMBER() OVER (
        PARTITION BY category_id ORDER BY created_at
      ) as new_sort_order
      FROM sops
    )
    UPDATE sops
    SET sort_order = numbered_sops.new_sort_order
    FROM numbered_sops
    WHERE sops.id = numbered_sops.id;
    
    -- Make sort_order NOT NULL after setting initial values
    ALTER TABLE sops ALTER COLUMN sort_order SET NOT NULL;
  END IF;
END $$;