-- THE LINE — 기능 관리(관리자 페이지 > 기능 관리)
--
-- 스위치마다 켜짐·꺼짐을 저장합니다. 스위치 목록과 기본값은 lib/features.js의 FeatureCatalog에 있고,
-- 여기에 없는 스위치는 기본값을 씁니다(그래서 처음에는 빈 표여도 됩니다).
-- 읽기는 누구나(화면을 그릴 때 필요), 바꾸기는 서버(관리자 확인 뒤)만 할 수 있습니다.
--
-- 0029 다음에 실행하세요. 여러 번 실행해도 안전합니다.

create table if not exists platform_features (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  is_on boolean not null,
  updated_at timestamptz not null default now()
);

alter table platform_features enable row level security;

drop policy if exists "platform_features_read" on platform_features;
create policy "platform_features_read" on platform_features for select using (true);

revoke all on platform_features from anon, authenticated;
grant select on platform_features to anon, authenticated;
grant select, insert, update, delete on platform_features to service_role;
