UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/4617c7d9-0a64-47d7-b378-66c0e36d862f/jove-espuma-avena.jpg'] WHERE id = '24cc2af8-67bd-4e08-bc5c-75b243b13bbe';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/e0382a94-029e-46c8-b2ab-78ccbd171989/jove-serum-vitamina-c.jpg'] WHERE id = '2f0ef75b-51d9-450e-af91-6f7c7f654ca5';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/802e1a06-96ec-453b-9a78-cf86bcb35a4b/jove-serum-niacinamida.jpg'] WHERE id = 'fb0178b1-8de2-4788-b37b-c88ab113e357';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/fd20f711-726a-46ce-b6bf-dc8f2035286c/jove-gel-aloe.jpg'] WHERE id = '7c9a8efa-e41d-4628-bf99-11c6e017260c';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/203b2c38-05b4-4873-afa8-be39d0545dd2/jove-crema-nocturna.jpg'] WHERE id = 'd866f044-a0f9-402d-9791-66c6e975fad2';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/e072dcd5-35d7-4f7c-b46c-307e80e5ac4e/jove-mascarilla-arcilla-rosa.jpg'] WHERE id = '66361513-0306-4caa-a7bf-96e73b01c0ef';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/aed63599-8608-4fdf-b101-64e78ec10ac6/jove-tonico-rosas.jpg'] WHERE id = '6c4521f4-7f33-46ac-86d4-7a34373b4566';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/d7c015e9-4b0b-4271-92c7-b03d281bdf48/jove-exfoliante-pha.jpg'] WHERE id = '041fb8d3-f2d5-432d-a0f8-417438e36324';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/a1357dea-c29f-455a-b842-bb7016bb3add/jove-contorno-cafeina.jpg'] WHERE id = '1fcb4550-baff-4603-b850-4ef95272776e';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/b83af094-f87b-435d-9072-0ddcdc5077b2/jove-balsamo-karite.jpg'] WHERE id = '586bfcf4-27f7-4d7b-bf3b-7eac8eafd910';
UPDATE public.products SET images = ARRAY['/__l5e/assets-v1/3293da86-80fe-4d15-8ae6-dd047c2dbf1a/jove-kit-rutina-esencial.jpg'] WHERE id = '1016e0ca-b5f8-4a88-962a-060512d11f69';
DELETE FROM public.products WHERE id NOT IN (
  'bcb614ce-c8f3-48f2-887a-e2d4e97551eb',
  '24cc2af8-67bd-4e08-bc5c-75b243b13bbe',
  '7e6a0286-2de3-443a-a5fd-901dc8e1fe26',
  '2f0ef75b-51d9-450e-af91-6f7c7f654ca5',
  'fb0178b1-8de2-4788-b37b-c88ab113e357',
  '9c25268f-dc61-476a-af2c-269691ed5d73',
  '7c9a8efa-e41d-4628-bf99-11c6e017260c',
  'd866f044-a0f9-402d-9791-66c6e975fad2',
  '87ffcf48-c32a-4832-9826-1267fc83279d',
  '66361513-0306-4caa-a7bf-96e73b01c0ef',
  '6c4521f4-7f33-46ac-86d4-7a34373b4566',
  '041fb8d3-f2d5-432d-a0f8-417438e36324',
  '1fcb4550-baff-4603-b850-4ef95272776e',
  '586bfcf4-27f7-4d7b-bf3b-7eac8eafd910',
  '1016e0ca-b5f8-4a88-962a-060512d11f69'
);