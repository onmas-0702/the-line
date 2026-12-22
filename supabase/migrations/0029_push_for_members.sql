-- 더 라인 — 새 글 휴대폰 알림을 가입한 회원 모두에게
--
-- 1. 알림 켜기: 멤버십 회원만 → 로그인한 회원이면 누구나(본인 기기만).
-- 2. 발송 깨우기: 5분마다 새로 공개된 글이 있는지 확인해 알림을 보냅니다(방문자가 없어도 늦지 않게).
--
-- 0028 다음에 실행하세요. 여러 번 실행해도 안전합니다(같은 이름의 예약 작업은 새 내용으로 바뀝니다).

drop policy if exists "push_subscriptions_subscriber_insert" on push_subscriptions;
drop policy if exists "push_subscriptions_self_insert" on push_subscriptions;
create policy "push_subscriptions_self_insert" on push_subscriptions
  for insert to authenticated with check (user_id = auth.uid());

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('the-line-push-dispatch', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://theline.it.kr/api/notifications/dispatch',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
$$);
