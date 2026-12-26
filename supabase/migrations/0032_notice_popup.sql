-- THE LINE — 팝업 공지
--
-- 공지를 보여 주는 방식을 고릅니다(lib/community.js의 NoticeDisplay).
--   board  게시판 — 공지사항 페이지·마이 페이지(지금까지의 공지는 모두 이것)
--   popup  팝업 — 메인 페이지에 뜨는 짧은 안내. 누구나 보고, popup_until까지만 뜹니다.
-- 팝업은 짧게 쓰도록 DB에서도 글자 수를 막습니다(제목 20자, 내용 80자).
--
-- 0031 다음에 실행하세요. 여러 번 실행해도 안전합니다.

alter table channel_notices add column if not exists display text not null default 'board';
alter table channel_notices add column if not exists popup_until timestamptz;

alter table channel_notices drop constraint if exists channel_notices_display_check;
alter table channel_notices add constraint channel_notices_display_check check (
  display = 'board'
  or (
    display = 'popup'
    and audience = 'guest'
    and popup_until is not null
    and char_length(title) <= 20
    and char_length(body) <= 80
  )
);

-- 지금 메인에 떠 있는 시범운영 안내를 공지로 옮깁니다(관리자 화면에서 고치거나 지울 수 있게).
insert into channel_notices (channel_id, title, body, audience, display, popup_until)
select c.id, '시범운영 안내',
       E'12월 26일부터 한 달간 시범운영합니다.\n멤버십 기능은 1월 중 이용하실 수 있습니다.',
       'guest', 'popup', '2027-01-25 23:59:59+09'
from channels c
where c.slug = 'theline'
  and not exists (select 1 from channel_notices n where n.display = 'popup');
