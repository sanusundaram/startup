/*
  # Initial Schema for Startup Pitch Arena

  1. New Tables
    - `users`
      - `id` (uuid, primary key) 
      - `email` (text, unique)
      - `full_name` (text)
      - `role` (enum: entrepreneur, mentor, community, admin)
      - `bio` (text, optional)
      - `expertise` (text array, for mentors)
      - `avatar_url` (text, optional)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `startup_ideas`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `problem_statement` (text)
      - `solution` (text)
      - `target_market` (text)
      - `business_model` (text)
      - `tags` (text array)
      - `stage` (enum: idea, prototype, mvp, growth)
      - `user_id` (uuid, foreign key)
      - `votes_count` (integer, default 0)
      - `comments_count` (integer, default 0) 
      - `mentor_rating` (decimal, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `votes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `idea_id` (uuid, foreign key)
      - `type` (enum: upvote, downvote)
      - `weight` (integer, default 1, mentors get weight 3)
      - `created_at` (timestamptz)

    - `comments`
      - `id` (uuid, primary key)
      - `content` (text)
      - `user_id` (uuid, foreign key)
      - `idea_id` (uuid, foreign key)
      - `parent_id` (uuid, optional foreign key for replies)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `mentor_feedback`
      - `id` (uuid, primary key)
      - `idea_id` (uuid, foreign key)
      - `mentor_id` (uuid, foreign key)
      - `rating` (integer, 1-5)
      - `strengths` (text)
      - `weaknesses` (text)
      - `suggestions` (text)
      - `market_potential` (integer, 1-5)
      - `technical_feasibility` (integer, 1-5)
      - `business_viability` (integer, 1-5)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `type` (enum: vote, comment, feedback, mention)
      - `title` (text)
      - `message` (text)
      - `read` (boolean, default false)
      - `related_id` (uuid, optional)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to read/write their own data
    - Add policies for public read access where appropriate
    - Add mentor-specific policies for feedback table

  3. Indexes
    - Add indexes for commonly queried columns
    - Add composite indexes for complex queries

  4. Functions and Triggers
    - Auto-update vote counts on startup_ideas
    - Auto-update comment counts on startup_ideas
    - Auto-update mentor ratings based on feedback
    - Create user profile on signup
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('entrepreneur', 'mentor', 'community', 'admin');
CREATE TYPE idea_stage AS ENUM ('idea', 'prototype', 'mvp', 'growth');
CREATE TYPE vote_type AS ENUM ('upvote', 'downvote');
CREATE TYPE notification_type AS ENUM ('vote', 'comment', 'feedback', 'mention');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role user_role NOT NULL DEFAULT 'community',
  bio text,
  expertise text[] DEFAULT '{}',
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Startup ideas table
CREATE TABLE IF NOT EXISTS startup_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  problem_statement text NOT NULL,
  solution text NOT NULL,
  target_market text NOT NULL,
  business_model text DEFAULT '',
  tags text[] DEFAULT '{}',
  stage idea_stage NOT NULL DEFAULT 'idea',
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  votes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  mentor_rating decimal DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id uuid NOT NULL REFERENCES startup_ideas(id) ON DELETE CASCADE,
  type vote_type NOT NULL,
  weight integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, idea_id)
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id uuid NOT NULL REFERENCES startup_ideas(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES comments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Mentor feedback table
CREATE TABLE IF NOT EXISTS mentor_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id uuid NOT NULL REFERENCES startup_ideas(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  strengths text NOT NULL,
  weaknesses text NOT NULL,
  suggestions text NOT NULL,
  market_potential integer NOT NULL CHECK (market_potential >= 1 AND market_potential <= 5),
  technical_feasibility integer NOT NULL CHECK (technical_feasibility >= 1 AND technical_feasibility <= 5),
  business_viability integer NOT NULL CHECK (business_viability >= 1 AND business_viability <= 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(idea_id, mentor_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean DEFAULT false,
  related_id uuid,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE startup_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users policies
CREATE POLICY "Users can read all profiles"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Startup ideas policies
CREATE POLICY "Anyone can read startup ideas"
  ON startup_ideas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create startup ideas"
  ON startup_ideas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own startup ideas"
  ON startup_ideas FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own startup ideas"
  ON startup_ideas FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Votes policies
CREATE POLICY "Anyone can read votes"
  ON votes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create votes"
  ON votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own votes"
  ON votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own votes"
  ON votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Anyone can read comments"
  ON comments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Mentor feedback policies
CREATE POLICY "Anyone can read mentor feedback"
  ON mentor_feedback FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Mentors can create feedback"
  ON mentor_feedback FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = mentor_id AND
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'mentor'
    )
  );

CREATE POLICY "Mentors can update own feedback"
  ON mentor_feedback FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = mentor_id AND
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'mentor'
    )
  );

-- Notifications policies
CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_startup_ideas_user_id ON startup_ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_created_at ON startup_ideas(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_votes_count ON startup_ideas(votes_count DESC);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_mentor_rating ON startup_ideas(mentor_rating DESC);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_stage ON startup_ideas(stage);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_tags ON startup_ideas USING gin(tags);

CREATE INDEX IF NOT EXISTS idx_votes_idea_id ON votes(idea_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON votes(user_id);
CREATE INDEX IF NOT EXISTS idx_votes_type ON votes(type);

CREATE INDEX IF NOT EXISTS idx_comments_idea_id ON comments(idea_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);

CREATE INDEX IF NOT EXISTS idx_mentor_feedback_idea_id ON mentor_feedback(idea_id);
CREATE INDEX IF NOT EXISTS idx_mentor_feedback_mentor_id ON mentor_feedback(mentor_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- Functions and Triggers

-- Function to handle user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO users (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Anonymous User'),
    COALESCE((new.raw_user_meta_data->>'role')::user_role, 'community')
  );
  RETURN new;
END;
$$ language plpgsql security definer;

-- Trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update vote counts
CREATE OR REPLACE FUNCTION update_idea_vote_count()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE startup_ideas 
    SET votes_count = (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = NEW.idea_id AND type = 'upvote'
    ) - (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = NEW.idea_id AND type = 'downvote'
    )
    WHERE id = NEW.idea_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE startup_ideas 
    SET votes_count = (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = OLD.idea_id AND type = 'upvote'
    ) - (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = OLD.idea_id AND type = 'downvote'
    )
    WHERE id = OLD.idea_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE startup_ideas 
    SET votes_count = (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = NEW.idea_id AND type = 'upvote'
    ) - (
      SELECT COUNT(*) FROM votes 
      WHERE idea_id = NEW.idea_id AND type = 'downvote'
    )
    WHERE id = NEW.idea_id;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ language plpgsql;

-- Trigger for vote count updates
DROP TRIGGER IF EXISTS update_vote_count_trigger ON votes;
CREATE TRIGGER update_vote_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON votes
  FOR EACH ROW EXECUTE FUNCTION update_idea_vote_count();

-- Function to update comment counts
CREATE OR REPLACE FUNCTION update_idea_comment_count()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE startup_ideas 
    SET comments_count = (
      SELECT COUNT(*) FROM comments WHERE idea_id = NEW.idea_id
    )
    WHERE id = NEW.idea_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE startup_ideas 
    SET comments_count = (
      SELECT COUNT(*) FROM comments WHERE idea_id = OLD.idea_id
    )
    WHERE id = OLD.idea_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ language plpgsql;

-- Trigger for comment count updates
DROP TRIGGER IF EXISTS update_comment_count_trigger ON comments;
CREATE TRIGGER update_comment_count_trigger
  AFTER INSERT OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_idea_comment_count();

-- Function to update mentor ratings
CREATE OR REPLACE FUNCTION update_mentor_rating()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE startup_ideas 
    SET mentor_rating = (
      SELECT AVG(rating) FROM mentor_feedback WHERE idea_id = NEW.idea_id
    )
    WHERE id = NEW.idea_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE startup_ideas 
    SET mentor_rating = COALESCE((
      SELECT AVG(rating) FROM mentor_feedback WHERE idea_id = OLD.idea_id
    ), 0)
    WHERE id = OLD.idea_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ language plpgsql;

-- Trigger for mentor rating updates
DROP TRIGGER IF EXISTS update_mentor_rating_trigger ON mentor_feedback;
CREATE TRIGGER update_mentor_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON mentor_feedback
  FOR EACH ROW EXECUTE FUNCTION update_mentor_rating();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language plpgsql;

-- Triggers for updated_at timestamps
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_startup_ideas_updated_at BEFORE UPDATE ON startup_ideas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mentor_feedback_updated_at BEFORE UPDATE ON mentor_feedback
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();