-- Add missing columns for variant/block tracking
ALTER TABLE public.training_blocks 
ADD COLUMN IF NOT EXISTS variant_cycle integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS block_sequence integer DEFAULT 1;

-- Fix the existing completed block to be active so user can proceed
UPDATE public.training_blocks 
SET status = 'active', 
    start_date = '2024-12-30',
    end_date = '2025-01-27',
    variant_cycle = 0,
    block_sequence = 1
WHERE id = '71ad8710-fc17-4d44-b8bd-b9a74c81cab8';