-- Add station times and running splits columns to hyrox_logs table
-- These store detailed performance metrics for HYROX sessions

ALTER TABLE public.hyrox_logs 
ADD COLUMN IF NOT EXISTS station_times JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS running_splits JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS total_time_seconds INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS avg_run_pace TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS avg_station_time INTEGER DEFAULT NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.hyrox_logs.station_times IS 'JSON object storing individual station completion times, e.g., {"ski_erg": 180, "sled_push": 120, "wall_balls": 90}';
COMMENT ON COLUMN public.hyrox_logs.running_splits IS 'JSON array of running split times in seconds, e.g., [240, 235, 248, 232]';
COMMENT ON COLUMN public.hyrox_logs.total_time_seconds IS 'Total session time in seconds';
COMMENT ON COLUMN public.hyrox_logs.avg_run_pace IS 'Average running pace as min:sec per unit, e.g., "5:30/km"';
COMMENT ON COLUMN public.hyrox_logs.avg_station_time IS 'Average station completion time in seconds';