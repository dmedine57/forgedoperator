-- Delete the empty training block so the app can create a fresh one with workouts
DELETE FROM public.training_blocks 
WHERE id = '71ad8710-fc17-4d44-b8bd-b9a74c81cab8'
  AND user_id = '99fc8540-3d31-4c0e-b199-1cf09ca2c07e';