-- THE LINE — 공지사항 공개 범위
--
-- 공지마다 볼 수 있는 사람을 정합니다(lib/community.js의 NoticeAudience).
--   guest      전체 공개 — 로그인하지 않은 사람도
--   member     회원 전용 — 로그인한 회원(일반회원 포함)
--   subscriber 멤버십 회원 전용
-- 이미 쓴 공지는 지금까지와 같이 'subscriber'로 남습니다. 운영자는 모든 공지를 봅니다.
--
-- 0030 다음에 실행하세요. 여러 번 실행해도 안전합니다.

alter table channel_notices add column if not exists audience text not null default 'subscriber';

alter table channel_notices drop constraint if exists channel_notices_audience_check;
alter table channel_notices add constraint channel_notices_audience_check
  check (audience in ('guest', 'member', 'subscriber'));

drop policy if exists "channel_notices_subscriber_read" on channel_notices;
drop policy if exists "channel_notices_audience_read" on channel_notices;
create policy "channel_notices_audience_read" on channel_notices
  for select using (
    audience = 'guest'
    or (audience = 'member' and auth.uid() is not null)
    or has_subscriber_access(auth.uid())
    or is_channel_member(channel_id)
  );
