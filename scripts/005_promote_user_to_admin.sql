-- Update this script with the email of the user you want to make an admin
-- Replace 'user@example.com' with the actual email address

UPDATE profiles
SET role = 'admin'
WHERE email = 'user@example.com';

-- To check all users and their roles:
-- SELECT id, email, full_name, role FROM profiles;
