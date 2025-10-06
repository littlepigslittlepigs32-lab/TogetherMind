-- Supabase Database Schema for TogetherMind
-- Run this SQL in your Supabase SQL editor to set up the database

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create mood_entries table
CREATE TABLE IF NOT EXISTS mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  mood_value INTEGER NOT NULL CHECK (mood_value >= 1 AND mood_value <= 10),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create journal_entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create goals table
CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target INTEGER NOT NULL DEFAULT 30,
  progress INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'personal',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create articles table
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  read_time INTEGER DEFAULT 5,
  author TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create user_articles table for tracking read articles
CREATE TABLE IF NOT EXISTS user_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  article_id UUID NOT NULL REFERENCES articles ON DELETE CASCADE,
  read_status BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, article_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_articles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create RLS policies for mood_entries
CREATE POLICY "Users can view own mood entries" ON mood_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mood entries" ON mood_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood entries" ON mood_entries
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood entries" ON mood_entries
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for journal_entries
CREATE POLICY "Users can view own journal entries" ON journal_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own journal entries" ON journal_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own journal entries" ON journal_entries
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own journal entries" ON journal_entries
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for goals
CREATE POLICY "Users can view own goals" ON goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals" ON goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals" ON goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own goals" ON goals
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for articles (public read)
CREATE POLICY "Anyone can view articles" ON articles
  FOR SELECT USING (true);

-- Create RLS policies for user_articles
CREATE POLICY "Users can view own article status" ON user_articles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own article status" ON user_articles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own article status" ON user_articles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own article status" ON user_articles
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_mood_entries_created_at ON mood_entries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_id ON journal_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at ON journal_entries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_user_articles_user_id ON user_articles(user_id);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);

-- Insert sample articles (optional - remove if not needed)
INSERT INTO articles (title, content, category, read_time, author) VALUES
('Understanding Anxiety: A Beginner''s Guide', 
 'Anxiety is a normal human emotion that everyone experiences at times. It''s our body''s natural response to stress or perceived danger. However, when anxiety becomes overwhelming, persistent, or interferes with daily life, it may be a sign of an anxiety disorder. This guide will help you understand the basics of anxiety, its symptoms, and initial coping strategies.

Common symptoms of anxiety include:
- Racing thoughts
- Rapid heartbeat
- Sweating or trembling
- Difficulty concentrating
- Sleep disturbances
- Avoiding certain situations

Remember, seeking help is a sign of strength, not weakness. If anxiety is affecting your quality of life, consider reaching out to a mental health professional.', 
 'Anxiety', 5, 'Dr. Sarah Smith'),

('Building Healthy Sleep Habits', 
 'Quality sleep is fundamental to mental health and overall well-being. Poor sleep can exacerbate mental health conditions, while good sleep habits can significantly improve mood, cognitive function, and emotional regulation.

Tips for better sleep:
1. Maintain a consistent sleep schedule
2. Create a relaxing bedtime routine
3. Keep your bedroom cool, dark, and quiet
4. Limit screen time before bed
5. Avoid caffeine and alcohol late in the day
6. Get regular exercise (but not too close to bedtime)
7. Consider mindfulness or relaxation techniques

The goal is to aim for 7-9 hours of quality sleep per night. If sleep problems persist for more than a few weeks, consult with a healthcare provider.', 
 'Sleep', 7, 'Dr. Michael Johnson'),

('Mindfulness in Daily Life', 
 'Mindfulness is the practice of being fully present and engaged in the current moment, without judgment. It''s a powerful tool for managing stress, anxiety, and improving overall mental well-being.

Simple mindfulness exercises:
- Deep breathing: Take 5 deep breaths, focusing on the sensation of air entering and leaving your body
- Body scan: Notice physical sensations from head to toe
- Mindful eating: Pay attention to taste, texture, and smell of your food
- Walking meditation: Focus on each step and your surroundings
- 5-4-3-2-1 technique: Name 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste

Start with just 5 minutes a day and gradually increase. Remember, mindfulness is a practice - be patient with yourself.', 
 'Mindfulness', 4, 'Sarah Chen'),

('The Power of Gratitude', 
 'Practicing gratitude has been scientifically proven to improve mental health, increase happiness, and reduce symptoms of depression and anxiety. It shifts our focus from what we lack to what we have.

Ways to practice gratitude:
- Keep a daily gratitude journal
- Write thank-you notes
- Mental gratitude meditation
- Share gratitude with others
- Create a gratitude jar
- Practice gratitude during challenging times

Research shows that consistently practicing gratitude for just 21 days can create lasting positive changes in the brain. Start small - even acknowledging one thing you''re grateful for each day can make a difference.', 
 'Gratitude', 6, 'Dr. Emily Rodriguez'),

('Managing Stress in Modern Life', 
 'Stress is inevitable, but chronic stress can have serious impacts on both physical and mental health. Learning to manage stress effectively is crucial for maintaining well-being in our fast-paced world.

Effective stress management techniques:
- Regular exercise
- Time management and prioritization
- Setting boundaries
- Social connections
- Hobbies and creative outlets
- Progressive muscle relaxation
- Limiting news and social media consumption
- Seeking support when needed

Remember, stress management is personal - what works for one person may not work for another. Experiment with different techniques to find what works best for you.', 
 'Stress Management', 8, 'Dr. James Wilson');

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
