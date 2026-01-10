-- End trial for user 99fc8540-3d31-4c0e-b199-1cf09ca2c07e immediately
UPDATE subscription_status 
SET status = 'INACTIVE', 
    trial_ends_at = now(), 
    trial_used_at = now(),
    updated_at = now() 
WHERE user_id = '99fc8540-3d31-4c0e-b199-1cf09ca2c07e';