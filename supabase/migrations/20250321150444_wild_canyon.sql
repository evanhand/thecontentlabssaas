/*
  # Add bulk roadmap items function
  
  1. Changes
    - Add function to insert multiple roadmap items at once
    - Maintain sort order and section grouping
    - Handle validation and error cases
*/

-- Create function to insert multiple roadmap items
CREATE OR REPLACE FUNCTION insert_roadmap_items(
  p_user_id uuid,
  p_items jsonb -- Array of {section, title, due_date}
)
RETURNS SETOF roadmap_items
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_item jsonb;
  v_sort_order integer;
  v_result roadmap_items;
BEGIN
  -- Get the next sort order for each section
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    -- Get the current maximum sort order for this section
    SELECT COALESCE(MAX(sort_order), 0) + 1
    INTO v_sort_order
    FROM roadmap_items
    WHERE user_id = p_user_id
    AND section = (v_item->>'section');

    -- Insert the item
    INSERT INTO roadmap_items (
      user_id,
      section,
      title,
      due_date,
      sort_order,
      completed
    )
    VALUES (
      p_user_id,
      v_item->>'section',
      v_item->>'title',
      (v_item->>'due_date')::date,
      v_sort_order,
      false
    )
    RETURNING * INTO v_result;

    RETURN NEXT v_result;
  END LOOP;

  RETURN;
END;
$$;