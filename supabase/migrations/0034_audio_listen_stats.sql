-- THE LINE — 청취 통계(관리자 모드 > 통계)
--
-- 날짜(한국 시간)·콘텐츠·기기마다 한 줄씩 남겨, 하루 청취수와 실제로 들은 시간을 셉니다.
--   · 청취수: 같은 기기가 같은 콘텐츠를 하루에 여러 번 들어도 1회(다음 날 다시 들으면 그날 1회)
--   · 청취 시간: 실제로 재생된 초를 더함
--   · 끝까지 들음: 그날 한 번이라도 끝까지 재생됨
-- 기기 번호는 0033과 같은 무작위 값입니다(회원 정보와 연결하지 않음).
-- 콘텐츠를 지워도 지난 통계가 줄지 않도록 audio_id는 audios에 묶지 않습니다.
-- 이 기능을 넣은 날부터 쌓입니다(지난 기록은 없음).
--
-- 0033 다음에 실행하세요. 여러 번 실행해도 안전합니다.

create table if not exists audio_listens (
  day date not null,
  audio_id uuid not null,
  device_id text not null check (char_length(device_id) between 8 and 64),
  channel_id uuid references channels(id) on delete cascade,
  seconds integer not null default 0 check (seconds >= 0),
  finished boolean not null default false,
  primary key (day, audio_id, device_id)
);

create index if not exists audio_listens_channel_day_idx on audio_listens (channel_id, day);

alter table audio_listens enable row level security;
revoke all on audio_listens from anon, authenticated;

-- 들은 시간 더하기 — 서버(/api/listening)만 부릅니다.
create or replace function record_audio_listen(target_audio uuid, device text, heard_seconds integer, is_finished boolean)
returns void
language sql
security definer
set search_path = public
as $$
  insert into audio_listens as l (day, audio_id, device_id, channel_id, seconds, finished)
  select (now() at time zone 'Asia/Seoul')::date, a.id, device, a.channel_id,
         least(greatest(heard_seconds, 0), 86400), coalesce(is_finished, false)
  from audios a
  where a.id = target_audio
  on conflict (day, audio_id, device_id) do update
    set seconds = least(l.seconds + excluded.seconds, 86400),
        finished = l.finished or excluded.finished;
$$;

revoke execute on function record_audio_listen(uuid, text, integer, boolean) from public, anon, authenticated;
grant execute on function record_audio_listen(uuid, text, integer, boolean) to service_role;

-- 통계 읽기 — 그 채널의 '콘텐츠 관리' 권한이 있는 운영자만. period: day | week(월요일 시작) | month
-- → [{ start, audio_id, title, listens, seconds, finished }]
create or replace function audio_listen_stats(target_channel uuid, period text, from_day date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not has_channel_permission(target_channel, 'manage') then
    raise exception '통계를 볼 권한이 없습니다.' using errcode = '42501';
  end if;
  if period not in ('day', 'week', 'month') then
    raise exception '알 수 없는 기간입니다.' using errcode = '22023';
  end if;

  return (
    select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
    from (
      select to_char(date_trunc(period, l.day::timestamp), 'YYYY-MM-DD') as start,
             l.audio_id,
             max(a.title) as title,
             count(*) as listens,
             sum(l.seconds) as seconds,
             count(*) filter (where l.finished) as finished
      from audio_listens l
      left join audios a on a.id = l.audio_id
      where l.channel_id = target_channel and l.day >= from_day
      group by 1, 2
    ) t
  );
end;
$$;

revoke execute on function audio_listen_stats(uuid, text, date) from public, anon;
grant execute on function audio_listen_stats(uuid, text, date) to authenticated;
