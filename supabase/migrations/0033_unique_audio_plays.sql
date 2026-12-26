-- THE LINE — 청취수를 기기마다 한 번만 세기
--
-- 지금까지는 재생할 때마다 audios.plays가 1씩 올랐습니다. 이제 어느 기기가 어느 콘텐츠를 들었는지 남겨 두고,
-- 처음 듣는 기기일 때만 1을 올립니다(같은 기기는 몇 번을 들어도 1회).
--   · 기기 번호는 브라우저가 만든 무작위 값입니다(이름·연락처·회원 정보와 연결하지 않음).
--   · 이미 쌓인 청취수는 그대로 둡니다.
--   · 이 표는 아무도 직접 읽거나 쓸 수 없고, 아래 함수로만 기록됩니다.
--
-- 0032 다음에 실행하세요. 여러 번 실행해도 안전합니다.

create table if not exists audio_play_devices (
  audio_id uuid not null references audios(id) on delete cascade,
  device_id text not null check (char_length(device_id) between 8 and 64),
  first_played_at timestamptz not null default now(),
  primary key (audio_id, device_id)
);

alter table audio_play_devices enable row level security;
revoke all on audio_play_devices from anon, authenticated;

-- 처음 듣는 기기면 청취수를 1 올리고 true, 이미 들은 기기면 false.
create or replace function record_audio_play(target_audio uuid, device text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if device is null or char_length(device) not between 8 and 64 then
    return false;
  end if;

  insert into audio_play_devices (audio_id, device_id)
  select id, device from audios where id = target_audio
  on conflict do nothing;

  if not found then
    return false;
  end if;

  update audios set plays = plays + 1 where id = target_audio;
  return true;
end;
$$;

grant execute on function record_audio_play(uuid, text) to anon, authenticated;
