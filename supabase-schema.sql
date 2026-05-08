-- Run this in your Supabase SQL Editor

create table workout_logs (
  id uuid default gen_random_uuid() primary key,
  profile text not null check (profile in ('aamir', 'meemo')),
  date date not null,
  exercise text not null,
  sets integer,
  reps integer,
  duration_minutes integer,
  notes text,
  created_at timestamptz default now()
);

create table diet_logs (
  id uuid default gen_random_uuid() primary key,
  profile text not null check (profile in ('aamir', 'meemo')),
  date date not null,
  meal text not null,
  food_item text not null,
  calories integer,
  notes text,
  created_at timestamptz default now()
);

create table habit_logs (
  id uuid default gen_random_uuid() primary key,
  date date not null,
  habit_key text not null,
  habit_label text not null,
  quantity numeric,
  points_earned integer not null,
  created_at timestamptz default now()
);

create table points_transactions (
  id uuid default gen_random_uuid() primary key,
  date date not null,
  type text not null check (type in ('earn', 'redeem')),
  points integer not null,
  description text,
  created_at timestamptz default now()
);

create table rewards (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  points_required integer not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table reward_claims (
  id uuid default gen_random_uuid() primary key,
  reward_id uuid references rewards(id),
  reward_title text not null,
  points_spent integer not null,
  claimed_at timestamptz default now()
);

-- Disable RLS for all tables (private app, no auth needed)
alter table workout_logs disable row level security;
alter table diet_logs disable row level security;
alter table habit_logs disable row level security;
alter table points_transactions disable row level security;
alter table rewards disable row level security;
alter table reward_claims disable row level security;

-- Seed initial rewards
insert into rewards (title, description, points_required) values
  ('$200 Shopping Spree', 'Go wild! 🛍️', 700),
  ('Dinner Date', 'Fancy restaurant of your choice 🍽️', 400),
  ('Spa Day', 'Full day at the spa 💆', 500),
  ('Movie Night', 'Movie + snacks of your choice 🍿', 150);
