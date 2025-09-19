export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'entrepreneur' | 'mentor' | 'community' | 'admin';
  bio?: string;
  expertise?: string[];
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface StartupIdea {
  id: string;
  title: string;
  description: string;
  problem_statement: string;
  solution: string;
  target_market: string;
  business_model: string;
  tags: string[];
  stage: 'idea' | 'prototype' | 'mvp' | 'growth';
  user_id: string;
  user?: User;
  votes_count: number;
  comments_count: number;
  mentor_rating: number;
  created_at: string;
  updated_at: string;
}

export interface Vote {
  id: string;
  user_id: string;
  idea_id: string;
  type: 'upvote' | 'downvote';
  weight: number;
  created_at: string;
}

export interface Comment {
  id: string;
  content: string;
  user_id: string;
  idea_id: string;
  parent_id?: string;
  user?: User;
  replies?: Comment[];
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'vote' | 'comment' | 'feedback' | 'mention';
  title: string;
  message: string;
  read: boolean;
  related_id?: string;
  created_at: string;
}

export interface MentorFeedback {
  id: string;
  idea_id: string;
  mentor_id: string;
  rating: number;
  strengths: string;
  weaknesses: string;
  suggestions: string;
  market_potential: number;
  technical_feasibility: number;
  business_viability: number;
  created_at: string;
  updated_at: string;
}