-- Insert sample interests
INSERT INTO public.interests (name, description) VALUES
  ('Artificial Intelligence', 'Machine learning, deep learning, and AI applications'),
  ('Web Development', 'Frontend and backend web technologies'),
  ('Mobile Development', 'iOS and Android app development'),
  ('Data Science', 'Data analysis, visualization, and statistical modeling'),
  ('Cybersecurity', 'Information security and ethical hacking'),
  ('Cloud Computing', 'AWS, Azure, GCP, and cloud architecture'),
  ('DevOps', 'CI/CD, containerization, and infrastructure automation'),
  ('Blockchain', 'Distributed ledger technology and cryptocurrencies'),
  ('IoT', 'Internet of Things and embedded systems'),
  ('Game Development', 'Video game design and development'),
  ('UI/UX Design', 'User interface and user experience design'),
  ('Database Management', 'SQL, NoSQL, and database optimization'),
  ('Networking', 'Computer networks and protocols'),
  ('Robotics', 'Robotic systems and automation'),
  ('Research', 'Academic research and publications')
ON CONFLICT (name) DO NOTHING;
