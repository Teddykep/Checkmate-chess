-- Run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique,
 piece_skin text not null default 'classic',
 board_theme text not null default 'wood',
 updated_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,username) values(new.id,coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1))) on conflict(id) do nothing;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create table if not exists public.matchmaking_queue (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.games (
 id uuid primary key default gen_random_uuid(),
 white_id uuid not null references auth.users(id),
 black_id uuid references auth.users(id),
 fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 ply integer not null default 0,
 status text not null default 'waiting' check(status in ('waiting','active','finished')),
 result text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.matchmaking_queue enable row level security;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "users manage own profile" on public.profiles for all to authenticated using (auth.uid()=id) with check (auth.uid()=id);
create policy "players can read their games" on public.games for select to authenticated using (auth.uid()=white_id or auth.uid()=black_id);
revoke insert,update,delete on public.games from anon,authenticated;
revoke all on public.matchmaking_queue from anon,authenticated;
grant select on public.games,public.profiles to authenticated;
grant insert,update,delete on public.profiles to authenticated;
create or replace function public.find_or_create_match()
returns public.games language plpgsql security definer set search_path=public as $$
declare me uuid:=auth.uid(); rival uuid; g public.games;
begin
 if me is null then raise exception 'Sign in first'; end if;
 perform pg_advisory_xact_lock(hashtext('checkmate-matchmaking'));
 select user_id into rival from matchmaking_queue where user_id<>me order by created_at for update skip locked limit 1;
 if rival is not null then
  delete from matchmaking_queue where user_id in (me,rival);
  update games set black_id=me,status='active',updated_at=now()
   where id=(select id from games where white_id=rival and status='waiting' order by created_at desc limit 1)
   returning * into g;
  if g.id is null then
   insert into games(white_id,black_id,status) values(rival,me,'active') returning * into g;
  end if;
  return g;
 end if;
 insert into matchmaking_queue(user_id) values(me) on conflict(user_id) do nothing;
 select * into g from games where white_id=me and status='waiting' order by created_at desc limit 1;
 if g.id is null then insert into games(white_id,status) values(me,'waiting') returning * into g; end if;
 return g;
end; $$;
create or replace function public.make_chess_move(p_game_id uuid,p_expected_ply integer,p_fen text,p_san text,p_result text default null)
returns public.games language plpgsql security definer set search_path=public as $$
declare g public.games; me uuid:=auth.uid(); expected_color text;
begin
 select * into g from games where id=p_game_id for update;
 if g.id is null or (me<>g.white_id and me<>g.black_id) then raise exception 'Game not found'; end if;
 if g.status<>'active' then raise exception 'Game is not active'; end if;
 if g.ply<>p_expected_ply then raise exception 'Position changed; refresh the game'; end if;
 expected_color:=case when mod(g.ply,2)=0 then 'white' else 'black' end;
 if (expected_color='white' and me<>g.white_id) or (expected_color='black' and me<>g.black_id) then raise exception 'Not your turn'; end if;
 update games set fen=p_fen,ply=ply+1,result=p_result,status=case when p_result is null then 'active' else 'finished' end,updated_at=now() where id=p_game_id returning * into g;
 return g;
end; $$;
grant execute on function public.find_or_create_match() to authenticated;
grant execute on function public.make_chess_move(uuid,integer,text,text,text) to authenticated;
alter publication supabase_realtime add table public.games;