-- ============================================================
-- Ice Diamonds Finance — Schema + April 2026 Seed Data
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- Tables
-- ============================================================

create table if not exists months (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  year integer not null,
  month_number integer not null,
  created_at timestamptz default now()
);

create table if not exists fixed_expenses (
  id uuid primary key default uuid_generate_v4(),
  month_id uuid references months(id) on delete cascade,
  name text not null,
  amount numeric(10,2) not null default 0,
  notes text,
  status text not null default 'לא שולם' check (status in ('שולם', 'שולם חלקית', 'לא שולם')),
  created_at timestamptz default now()
);

create table if not exists variable_expenses (
  id uuid primary key default uuid_generate_v4(),
  month_id uuid references months(id) on delete cascade,
  name text not null,
  amount numeric(10,2) not null default 0,
  notes text,
  date date,
  status text not null default 'לא שולם' check (status in ('שולם', 'שולם חלקית', 'לא שולם')),
  created_at timestamptz default now()
);

create table if not exists debts (
  id uuid primary key default uuid_generate_v4(),
  month_id uuid references months(id) on delete cascade,
  name text not null,
  monthly_payment numeric(10,2) not null default 0,
  current_balance numeric(10,2) not null default 0,
  payment_date date,
  original_amount numeric(10,2) not null default 0,
  created_at timestamptz default now()
);

create table if not exists income_entries (
  id uuid primary key default uuid_generate_v4(),
  month_id uuid references months(id) on delete cascade,
  source text not null,
  amount numeric(10,2) not null default 0,
  channel text not null,
  date date not null,
  created_at timestamptz default now()
);

create table if not exists deliveries (
  id uuid primary key default uuid_generate_v4(),
  month_id uuid references months(id) on delete cascade,
  date date not null,
  route_from text not null,
  route_to text not null,
  price numeric(10,2) not null default 0,
  notes text,
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table months enable row level security;
alter table fixed_expenses enable row level security;
alter table variable_expenses enable row level security;
alter table debts enable row level security;
alter table income_entries enable row level security;
alter table deliveries enable row level security;

-- Allow authenticated users full access to all tables
create policy "auth_all" on months for all to authenticated using (true) with check (true);
create policy "auth_all" on fixed_expenses for all to authenticated using (true) with check (true);
create policy "auth_all" on variable_expenses for all to authenticated using (true) with check (true);
create policy "auth_all" on debts for all to authenticated using (true) with check (true);
create policy "auth_all" on income_entries for all to authenticated using (true) with check (true);
create policy "auth_all" on deliveries for all to authenticated using (true) with check (true);

-- ============================================================
-- Seed: April 2026 + March 2026
-- ============================================================

-- Months
insert into months (id, name, year, month_number) values
  ('11111111-1111-1111-1111-111111111111', 'אפריל 2026', 2026, 4),
  ('22222222-2222-2222-2222-222222222222', 'מרץ 2026', 2026, 3);

-- Fixed Expenses — April 2026
insert into fixed_expenses (month_id, name, amount, notes, status) values
  ('11111111-1111-1111-1111-111111111111', 'שכר דירה', 4500, 'חודשי', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'ביטוח לאומי', 1200, 'תשלום קבוע', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'ביטוח עסק', 350, 'בנק הפועלים', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'אינטרנט', 180, 'פרטנר', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'טלפון', 120, 'cellcom', 'שולם חלקית'),
  ('11111111-1111-1111-1111-111111111111', 'חשמל', 420, 'חברת חשמל', 'לא שולם'),
  ('11111111-1111-1111-1111-111111111111', 'ארנונה', 650, 'עיריית ת״א', 'שולם');

-- Variable Expenses — April 2026
insert into variable_expenses (month_id, name, amount, notes, date, status) values
  ('11111111-1111-1111-1111-111111111111', 'חומרי אריזה', 380, 'קנייה מהספק', '2026-04-03', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'דלק', 250, 'נסיעות עסקיות', '2026-04-07', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'כלים לסדנה', 620, 'ספק כלים', '2026-04-10', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'פרסום ברשתות', 500, 'פייסבוק + אינסטגרם', '2026-04-12', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'אוכל ומשקאות לפגישות', 180, 'פגישת לקוחות', '2026-04-15', 'שולם חלקית'),
  ('11111111-1111-1111-1111-111111111111', 'תוכנות וכלים דיגיטליים', 150, 'Adobe + Canva', '2026-04-18', 'שולם'),
  ('11111111-1111-1111-1111-111111111111', 'משלוח דחוף', 90, 'שליח מיוחד', '2026-04-22', 'לא שולם');

-- Debts — April 2026
insert into debts (month_id, name, monthly_payment, current_balance, payment_date, original_amount) values
  ('11111111-1111-1111-1111-111111111111', 'הלוואת בנק לאומי', 1500, 18000, '2026-04-15', 36000),
  ('11111111-1111-1111-1111-111111111111', 'כרטיס אשראי ויזה', 800, 4200, '2026-04-20', 8000),
  ('11111111-1111-1111-1111-111111111111', 'הלוואת ציוד', 600, 6000, '2026-04-10', 12000),
  ('11111111-1111-1111-1111-111111111111', 'חוב לספק יהלומים', 2000, 10000, '2026-04-01', 20000);

-- Income — April 2026
insert into income_entries (month_id, source, amount, channel, date) values
  ('11111111-1111-1111-1111-111111111111', 'מכירת טבעת יהלום', 3500, 'קארדקום', '2026-04-02'),
  ('11111111-1111-1111-1111-111111111111', 'שרשרת זהב — לקוח פרטי', 2200, 'מזומן', '2026-04-04'),
  ('11111111-1111-1111-1111-111111111111', 'UPS — עמלת חודש מרץ', 4800, 'UPS', '2026-04-05'),
  ('11111111-1111-1111-1111-111111111111', 'מקסימוס — מכירות שבוע 1', 6200, 'מקסימוס', '2026-04-07'),
  ('11111111-1111-1111-1111-111111111111', 'עגיל יהלום — זוג', 1800, 'העברה בנקאית', '2026-04-09'),
  ('11111111-1111-1111-1111-111111111111', 'תיקון שעון — לקוח קבוע', 350, 'מזומן', '2026-04-11'),
  ('11111111-1111-1111-1111-111111111111', 'מקסימוס — מכירות שבוע 2', 5900, 'מקסימוס', '2026-04-14'),
  ('11111111-1111-1111-1111-111111111111', 'ענק זהב 18 קראט', 4100, 'קארדקום', '2026-04-16'),
  ('11111111-1111-1111-1111-111111111111', 'UPS — בונוס ביצועים', 1500, 'UPS', '2026-04-18'),
  ('11111111-1111-1111-1111-111111111111', 'מקסימוס — מכירות שבוע 3', 7300, 'מקסימוס', '2026-04-21'),
  ('11111111-1111-1111-1111-111111111111', 'טבעת אירוסין מיוחדת', 8500, 'העברה בנקאית', '2026-04-24'),
  ('11111111-1111-1111-1111-111111111111', 'מקסימוס — מכירות שבוע 4', 6100, 'מקסימוס', '2026-04-28');

-- Deliveries — April 2026
insert into deliveries (month_id, date, route_from, route_to, price, notes) values
  ('11111111-1111-1111-1111-111111111111', '2026-04-02', 'תל אביב', 'רמת גן', 150, 'משלוח טבעת'),
  ('11111111-1111-1111-1111-111111111111', '2026-04-05', 'תל אביב', 'הרצליה', 200, 'שרשרת + עגיל'),
  ('11111111-1111-1111-1111-111111111111', '2026-04-08', 'תל אביב', 'נתניה', 280, 'חבילה גדולה'),
  ('11111111-1111-1111-1111-111111111111', '2026-04-12', 'תל אביב', 'פתח תקווה', 160, ''),
  ('11111111-1111-1111-1111-111111111111', '2026-04-15', 'תל אביב', 'חולון', 120, 'תיקון שעון'),
  ('11111111-1111-1111-1111-111111111111', '2026-04-19', 'תל אביב', 'ראשון לציון', 140, ''),
  ('11111111-1111-1111-1111-111111111111', '2026-04-22', 'תל אביב', 'בת ים', 100, 'לקוח VIP'),
  ('11111111-1111-1111-1111-111111111111', '2026-04-25', 'תל אביב', 'גבעתיים', 130, 'טבעת אירוסין');

-- ============================================================
-- March 2026 Data (lighter)
-- ============================================================

insert into fixed_expenses (month_id, name, amount, notes, status) values
  ('22222222-2222-2222-2222-222222222222', 'שכר דירה', 4500, 'חודשי', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'ביטוח לאומי', 1200, 'תשלום קבוע', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'ביטוח עסק', 350, 'בנק הפועלים', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'אינטרנט', 180, 'פרטנר', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'טלפון', 120, 'cellcom', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'חשמל', 380, 'חברת חשמל', 'שולם'),
  ('22222222-2222-2222-2222-222222222222', 'ארנונה', 650, 'עיריית ת״א', 'שולם');

insert into income_entries (month_id, source, amount, channel, date) values
  ('22222222-2222-2222-2222-222222222222', 'UPS — עמלת חודש פברואר', 4500, 'UPS', '2026-03-05'),
  ('22222222-2222-2222-2222-222222222222', 'מקסימוס — מרץ', 18000, 'מקסימוס', '2026-03-15'),
  ('22222222-2222-2222-2222-222222222222', 'מכירות יהלומים', 9500, 'קארדקום', '2026-03-20');
