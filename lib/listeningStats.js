// 청취 통계(관리자 모드 > 통계).
//   ListeningPeriod          — 일·주·월 보기. 화면에 보일 칸(시작 날짜)들과 이름을 만듭니다(한국 시간).
//   ListeningTotals          — 청취수·청취 시간·평균·끝까지 들은 비율(불변)
//   ListeningStats           — 서버에서 받은 줄들을 칸별·콘텐츠별로 묶은 결과(불변)
//   ListeningStatsRepository — DB 함수 audio_listen_stats(0034) 읽기
// 서버·클라이언트 양쪽에서 쓰므로 "use client"를 붙이지 않습니다.

import { SupabaseRepository } from "@/lib/supabaseRepository";

export class ListeningPeriod {
  static #KST_DAY = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });
  static #WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

  constructor({ key, label, count, currentLabel }) {
    Object.assign(this, { key, label, count, currentLabel });
    Object.freeze(this);
  }

  static DAY = new ListeningPeriod({ key: "day", label: "일", count: 14, currentLabel: "오늘" });
  static WEEK = new ListeningPeriod({ key: "week", label: "주", count: 12, currentLabel: "이번 주" });
  static MONTH = new ListeningPeriod({ key: "month", label: "월", count: 12, currentLabel: "이번 달" });
  static ALL = Object.freeze([ListeningPeriod.DAY, ListeningPeriod.WEEK, ListeningPeriod.MONTH]);

  static #parse(day) {
    return new Date(`${day}T00:00:00Z`);
  }

  static #format(date) {
    return date.toISOString().slice(0, 10);
  }

  /** 오래된 칸부터 지금 칸까지의 시작 날짜 "YYYY-MM-DD" 목록. */
  starts(now = new Date()) {
    const date = ListeningPeriod.#parse(ListeningPeriod.#KST_DAY.format(now));
    if (this.key === "week") date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7)); // 월요일부터
    if (this.key === "month") date.setUTCDate(1);
    return Array.from({ length: this.count }, (_, i) => {
      const start = new Date(date);
      const back = this.count - 1 - i;
      if (this.key === "month") start.setUTCMonth(start.getUTCMonth() - back);
      else start.setUTCDate(start.getUTCDate() - back * (this.key === "week" ? 7 : 1));
      return ListeningPeriod.#format(start);
    });
  }

  /** 막대 아래 짧은 이름. */
  shortLabel(start) {
    const [, month, day] = start.split("-").map(Number);
    return this.key === "month" ? `${month}월` : `${month}/${day}`;
  }

  /** 고른 칸의 이름 — "12월 26일 (토)" · "12월 21일 ~ 12월 27일" · "2026년 12월" */
  longLabel(start) {
    const date = ListeningPeriod.#parse(start);
    const text = (d) => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
    if (this.key === "month") return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월`;
    if (this.key === "day") return `${text(date)} (${ListeningPeriod.#WEEKDAYS[date.getUTCDay()]})`;
    const end = new Date(date);
    end.setUTCDate(end.getUTCDate() + 6);
    return `${text(date)} ~ ${text(end)}`;
  }
}

export class ListeningTotals {
  constructor({ listens = 0, seconds = 0, finished = 0 } = {}) {
    Object.assign(this, { listens, seconds, finished });
    Object.freeze(this);
  }

  static sum(rows) {
    return new ListeningTotals({
      listens: rows.reduce((n, r) => n + r.listens, 0),
      seconds: rows.reduce((n, r) => n + r.seconds, 0),
      finished: rows.reduce((n, r) => n + r.finished, 0),
    });
  }

  static timeLabel(seconds) {
    const total = Math.round(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours) return minutes ? `${hours.toLocaleString("ko-KR")}시간 ${minutes}분` : `${hours.toLocaleString("ko-KR")}시간`;
    if (minutes) return total % 60 ? `${minutes}분 ${total % 60}초` : `${minutes}분`;
    return `${total}초`;
  }

  get listensLabel() {
    return `${this.listens.toLocaleString("ko-KR")}회`;
  }

  get timeLabel() {
    return ListeningTotals.timeLabel(this.seconds);
  }

  get averageLabel() {
    return this.listens ? ListeningTotals.timeLabel(this.seconds / this.listens) : "-";
  }

  get finishedLabel() {
    return this.listens ? `${Math.round((this.finished / this.listens) * 100)}%` : "-";
  }
}

export class ListeningStats {
  static DELETED_TITLE = "삭제된 콘텐츠";

  #rows;

  constructor({ period, starts, rows = [] }) {
    this.period = period;
    this.#rows = rows;
    this.buckets = Object.freeze(
      starts.map((start) => Object.freeze({ start, totals: ListeningTotals.sum(rows.filter((r) => r.start === start)) }))
    );
    Object.freeze(this);
  }

  static fromRows(period, starts, rows) {
    return new ListeningStats({
      period,
      starts,
      rows: (rows || []).map((r) => ({
        start: r.start,
        audioId: r.audio_id,
        title: r.title || ListeningStats.DELETED_TITLE,
        listens: Number(r.listens) || 0,
        seconds: Number(r.seconds) || 0,
        finished: Number(r.finished) || 0,
      })),
    });
  }

  get isEmpty() {
    return this.#rows.length === 0;
  }

  totalsOf(start) {
    return this.buckets.find((b) => b.start === start)?.totals || new ListeningTotals();
  }

  /** 그 칸의 콘텐츠별 결과 — 많이 들은 순(같으면 오래 들은 순). */
  contentsOf(start) {
    return this.#rows
      .filter((r) => r.start === start)
      .sort((a, b) => b.listens - a.listens || b.seconds - a.seconds)
      .map((r) => ({ audioId: r.audioId, title: r.title, totals: new ListeningTotals(r) }));
  }
}

export class ListeningStatsRepository extends SupabaseRepository {
  /** → { ok, stats } | { ok: false, reason } */
  async load(period, now = new Date()) {
    if (!this.configured) return this.notConfigured();
    const starts = period.starts(now);
    const { data, error } = await this.client.rpc("audio_listen_stats", {
      target_channel: this.channelId,
      period: period.key,
      from_day: starts[0],
    });
    if (error) return SupabaseRepository.fail(error.message);
    return SupabaseRepository.ok({ stats: ListeningStats.fromRows(period, starts, data) });
  }
}
