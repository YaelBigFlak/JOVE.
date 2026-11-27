DROP POLICY IF EXISTS "settings_read" ON public.store_settings;
CREATE POLICY "settings_read"
  ON public.store_settings
  FOR SELECT
  TO anon, authenticated
  USING (id = 1);

DROP POLICY IF EXISTS "product_image_read" ON storage.objects;
CREATE POLICY "product_image_read"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND owner_id = (SELECT auth.uid()::text)
  );