// 커뮤니티 — 운영자 공지와 카카오톡 오픈채팅 참여 정보.
// 운영자는 스튜디오의 "공지" 탭에서 쓰고, 일반 공지는 공지사항 페이지(/notices), 회원 전용은 마이 페이지에 나옵니다.
// DB 규칙은 0016_engagement_mypage.sql(channel_notices, channel_community)과
// 0031_notice_audience.sql(공지 공개 범위 — 볼 수 없는 공지는 DB가 아예 내려 주지 않습니다).

import { MemberTier } from "@/lib/access";
import { ChannelDisplayName } from "@/lib/channel";
import { SupabaseRepository } from "@/lib/supabaseRepository";

/** 공지 종류 — 종류마다 볼 수 있는 사람과 나오는 곳이 하나로 정해집니다(서로 겹치지 않음).
 *    일반 공지: 누구나, 공지사항 페이지(/notices)
 *    회원 전용: 멤버십 회원, 마이 페이지의 공지
 *  값은 회원 단계(MemberTier)와 같습니다. */
export class NoticeAudience {
  static PUBLIC = Object.freeze({ value: MemberTier.GUEST, label: "일반 공지", place: "공지사항 페이지에서 누구나 볼 수 있습니다." });
  static MEMBERS = Object.freeze({
    value: MemberTier.SUBSCRIBER,
    label: "회원 전용",
    place: "마이 페이지의 공지에서 멤버십 회원만 볼 수 있습니다.",
  });
  static OPTIONS = Object.freeze([NoticeAudience.PUBLIC, NoticeAudience.MEMBERS]);

  /** 일반 공지가 아니면 모두 회원 전용으로 봅니다(모르는 값도 좁은 쪽으로). */
  static find(value) {
    return value === NoticeAudience.PUBLIC.value ? NoticeAudience.PUBLIC : NoticeAudience.MEMBERS;
  }
}

export class NoticeDraft {
  static TITLE_MAX = 100;
  static BODY_MAX = 5000;

  constructor({ title = "", body = "", isPinned = false, audience = NoticeAudience.PUBLIC.value } = {}) {
    this.title = String(title);
    this.body = String(body);
    this.isPinned = Boolean(isPinned);
    this.audience = NoticeAudience.find(audience).value;
    Object.freeze(this);
  }

  with(patch) {
    return new NoticeDraft({ ...this, ...patch });
  }

  validate() {
    if (!this.title.trim()) return "공지 제목을 적어 주시기 바랍니다.";
    if (this.title.length > NoticeDraft.TITLE_MAX) return `제목은 ${NoticeDraft.TITLE_MAX}자까지입니다.`;
    if (!this.body.trim()) return "공지 내용을 적어 주시기 바랍니다.";
    if (this.body.length > NoticeDraft.BODY_MAX) return `내용은 ${NoticeDraft.BODY_MAX}자까지입니다.`;
    return null;
  }

  toRow() {
    return { title: this.title.trim(), body: this.body.trim(), is_pinned: this.isPinned, audience: this.audience };
  }
}

export class Notice {
  constructor({ id, channelId, channelName, title, body, isPinned, audience, createdAt }) {
    Object.assign(this, { id, channelId, channelName, title, body, isPinned, audience, createdAt });
    Object.freeze(this);
  }

  /** 한국 날짜(2026-12-25 모양). */
  static #DAY = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });

  static fromRow(row) {
    return new Notice({
      id: row.id,
      channelId: row.channel_id,
      channelName: new ChannelDisplayName(row.channel?.name).text,
      title: row.title,
      body: row.body,
      isPinned: Boolean(row.is_pinned),
      audience: NoticeAudience.find(row.audience).value,
      createdAt: row.created_at,
    });
  }

  get href() {
    return `${NoticeBoard.PATH}/${this.id}`;
  }

  get dateLabel() {
    return this.createdAt ? Notice.#DAY.format(new Date(this.createdAt)).replaceAll("-", ".") : "";
  }

  /** 최근 7일 안의 공지인지("새 공지" 표시). */
  get isRecent() {
    return Date.now() - new Date(this.createdAt).getTime() < 7 * 86400 * 1000;
  }
}

/** 공지사항 페이지의 한 쪽(불변) — 목록, 번호, 쪽 이동. */
export class NoticeBoard {
  static PATH = "/notices";
  static TITLE = "공지사항";
  static PAGE_SIZE = 10;
  static #PAGE_LINKS = 5;

  constructor({ notices = [], total = 0, page = 1 } = {}) {
    this.notices = Object.freeze([...notices]);
    this.total = total;
    this.page = page;
    Object.freeze(this);
  }

  /** 주소의 ?page= 값 → 1 이상의 쪽 번호. */
  static parsePage(value) {
    const page = Number(value);
    return Number.isSafeInteger(page) && page > 0 && page < 100000 ? page : 1;
  }

  static pageHref(page) {
    return page > 1 ? `${NoticeBoard.PATH}?page=${page}` : NoticeBoard.PATH;
  }

  get pageCount() {
    return Math.max(1, Math.ceil(this.total / NoticeBoard.PAGE_SIZE));
  }

  /** 아래에 보일 쪽 번호들 — 지금 쪽을 가운데 두고 최대 5개. */
  get pageNumbers() {
    const size = Math.min(NoticeBoard.#PAGE_LINKS, this.pageCount);
    const first = Math.max(1, Math.min(this.page - Math.floor(size / 2), this.pageCount - size + 1));
    return Array.from({ length: size }, (_, i) => first + i);
  }

  /** 글 번호 — 맨 아래 글이 1번. */
  numberOf(index) {
    return this.total - (this.page - 1) * NoticeBoard.PAGE_SIZE - index;
  }
}

export class NoticeRepository extends SupabaseRepository {
  static TABLE = "channel_notices";
  static SELECT = "*, channel:channels(name)";

  /** 이 저장소의 채널 공지(채널 없이 만들면 읽을 수 있는 모든 채널의 공지). 고정 공지가 먼저. */
  async list() {
    return this.#list((query) => query);
  }

  /** 마이 페이지 — 회원 전용 공지만(일반 공지는 공지사항 페이지에 있음). */
  async listForMembers() {
    return this.#list((query) => query.neq("audience", NoticeAudience.PUBLIC.value));
  }

  async #list(filter) {
    if (!this.configured) return this.notConfigured({ notices: [] });
    const { data, error } = await filter(this.#rows())
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) return SupabaseRepository.fail(error.message, { notices: [] });
    return SupabaseRepository.ok({ notices: data.map(Notice.fromRow) });
  }

  /** 공지사항 페이지의 한 쪽 → { ok, board }. 일반 공지만 나옵니다. */
  async page(page) {
    const empty = { board: new NoticeBoard({ page }) };
    if (!this.configured) return this.notConfigured(empty);
    const from = (page - 1) * NoticeBoard.PAGE_SIZE;
    const { data, error, count } = await this.scoped(
      this.client.from(NoticeRepository.TABLE).select(NoticeRepository.SELECT, { count: "exact" })
    )
      .eq("audience", NoticeAudience.PUBLIC.value)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + NoticeBoard.PAGE_SIZE - 1);
    if (error?.code === "PGRST103") return SupabaseRepository.ok(empty); // 마지막 쪽보다 뒤
    if (error) return SupabaseRepository.fail(error.message, empty);
    return SupabaseRepository.ok({ board: new NoticeBoard({ notices: data.map(Notice.fromRow), total: count || 0, page }) });
  }

  /** 공지사항 페이지의 글 하나와 앞뒤 글 → { ok, notice, newer, older }. 없거나 일반 공지가 아니면 notice가 null. */
  async read(id) {
    const none = { notice: null, newer: null, older: null };
    if (!this.configured) return this.notConfigured(none);
    if (!NoticeRepository.#ID.test(id)) return SupabaseRepository.ok(none);
    const { data, error } = await this.#publicRows().eq("id", id).maybeSingle();
    if (error) return SupabaseRepository.fail(error.message, none);
    if (!data) return SupabaseRepository.ok(none);
    const [newer, older] = await Promise.all([
      this.#publicRows().gt("created_at", data.created_at).order("created_at", { ascending: true }).limit(1),
      this.#publicRows().lt("created_at", data.created_at).order("created_at", { ascending: false }).limit(1),
    ]);
    const first = (result) => (result.data?.[0] ? Notice.fromRow(result.data[0]) : null);
    return SupabaseRepository.ok({ notice: Notice.fromRow(data), newer: first(newer), older: first(older) });
  }

  static #ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

  #publicRows() {
    return this.#rows().eq("audience", NoticeAudience.PUBLIC.value);
  }

  #rows() {
    return this.scoped(this.client.from(NoticeRepository.TABLE).select(NoticeRepository.SELECT));
  }

  async add(draft, { authorId }) {
    if (!this.configured) return this.notConfigured();
    const invalid = draft.validate();
    if (invalid) return SupabaseRepository.fail(invalid);
    const { data, error } = await this.client
      .from(NoticeRepository.TABLE)
      .insert(this.withChannel({ ...draft.toRow(), author_id: authorId }))
      .select(NoticeRepository.SELECT)
      .single();
    if (error) return SupabaseRepository.fail(error.message);
    return SupabaseRepository.ok({ notice: Notice.fromRow(data) });
  }

  async update(id, draft) {
    if (!this.configured) return this.notConfigured();
    const invalid = draft.validate();
    if (invalid) return SupabaseRepository.fail(invalid);
    const { data, error } = await this.scoped(this.client.from(NoticeRepository.TABLE).update(draft.toRow()).eq("id", id))
      .select(NoticeRepository.SELECT)
      .single();
    if (error) return SupabaseRepository.fail(error.message);
    return SupabaseRepository.ok({ notice: Notice.fromRow(data) });
  }

  async remove(id) {
    if (!this.configured) return this.notConfigured();
    return this.deleteRow(NoticeRepository.TABLE, id);
  }
}

/** 오픈채팅 참여 정보(불변). */
export class CommunityInfo {
  static KAKAO_OPEN_CHAT = /^https:\/\/open\.kakao\.com\/[A-Za-z0-9/_-]+$/;

  constructor({ channelId = null, channelName = "", openChatUrl = "", entryCode = "", guide = "" } = {}) {
    this.channelId = channelId;
    this.channelName = channelName;
    this.openChatUrl = openChatUrl || "";
    this.entryCode = entryCode || "";
    this.guide = guide || "";
    Object.freeze(this);
  }

  static fromRow(row) {
    return new CommunityInfo({
      channelId: row.channel_id,
      channelName: new ChannelDisplayName(row.channel?.name).text,
      openChatUrl: row.open_chat_url,
      entryCode: row.entry_code,
      guide: row.guide,
    });
  }

  with(patch) {
    return new CommunityInfo({ ...this, ...patch });
  }

  get isReady() {
    return Boolean(this.openChatUrl);
  }

  validate() {
    const url = this.openChatUrl.trim();
    if (url && !CommunityInfo.KAKAO_OPEN_CHAT.test(url)) {
      return "카카오톡 오픈채팅 링크(https://open.kakao.com/…)를 넣어 주시기 바랍니다.";
    }
    if (this.entryCode.length > 20) return "참여코드는 20자까지입니다.";
    if (this.guide.length > 1000) return "안내는 1000자까지입니다.";
    return null;
  }

  toRow() {
    return {
      open_chat_url: this.openChatUrl.trim() || null,
      entry_code: this.entryCode.trim() || null,
      guide: this.guide.trim() || null,
    };
  }
}

export class ChannelCommunityRepository extends SupabaseRepository {
  static TABLE = "channel_community";

  /** 채널 한정이면 그 채널의 정보 하나, 아니면 읽을 수 있는 모든 채널의 정보. */
  async list() {
    if (!this.configured) return this.notConfigured({ items: [] });
    const { data, error } = await this.scoped(
      this.client.from(ChannelCommunityRepository.TABLE).select("*, channel:channels(name)")
    );
    if (error) return SupabaseRepository.fail(error.message, { items: [] });
    return SupabaseRepository.ok({ items: data.map(CommunityInfo.fromRow) });
  }

  async fetch() {
    const result = await this.list();
    return { ...result, info: result.items?.[0] || new CommunityInfo({ channelId: this.channelId }) };
  }

  async save(info) {
    if (!this.configured) return this.notConfigured();
    if (!this.channelId) return SupabaseRepository.fail("채널이 정해지지 않았습니다.");
    const invalid = info.validate();
    if (invalid) return SupabaseRepository.fail(invalid);
    const { error } = await this.client
      .from(ChannelCommunityRepository.TABLE)
      .upsert({ channel_id: this.channelId, ...info.toRow() }, { onConflict: "channel_id" });
    if (error) return SupabaseRepository.fail(error.message);
    return SupabaseRepository.ok();
  }
}
