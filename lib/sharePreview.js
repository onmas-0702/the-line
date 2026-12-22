// 링크 공유 미리보기(카카오톡·문자·SNS) — og:title · og:description · og:image 를 만듭니다.
// 카카오톡은 이 값들로 말풍선 아래 카드(그림 + 제목 + 설명)를 그립니다.
//   · 사이트 전체: 밤하늘 + 반달 + "은혜의 밤, The line" 그림(public/brand/og-default.jpg, 1200×630)
//   · 콘텐츠 화면: 그 콘텐츠의 제목 + 배경이미지(app/[channel]/content/[contentId]/share-image/[version]/route.js가
//     카카오톡이 읽을 수 있는 JPG 1200×630으로 바꿔 줌. 배경이미지가 없으면 채널 기본 배경 이미지,
//     그것도 없으면 사이트 그림)
// 서버(레이아웃의 metadata)에서만 씁니다.

import { createHash } from "node:crypto";
import { PLATFORM_TITLE } from "@/lib/mockData";
import { LinkedContentReader } from "@/lib/linkedContent";
import { supabase } from "@/lib/supabaseClient";
import { WebAppBrand } from "@/lib/webApp";

export class SharePreview {
  static DEFAULT_IMAGE = Object.freeze({ url: "/brand/og-default.jpg?v=2", width: 1200, height: 630, alt: PLATFORM_TITLE });

  /** 미리보기 그림 주소를 절대 주소로 만들 기준. 도메인을 연결하면 NEXT_PUBLIC_SITE_URL에 넣어 주세요
   *  (없으면 Vercel의 대표 주소, 그것도 없으면 내 컴퓨터). */
  static siteUrl() {
    if (process.env.NEXT_PUBLIC_SITE_URL) return new URL(process.env.NEXT_PUBLIC_SITE_URL);
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
    return new URL(`http://localhost:${process.env.PORT || 3000}`);
  }

  /** 루트 레이아웃에 넣을 기본값. */
  static base() {
    return {
      metadataBase: SharePreview.siteUrl(),
      openGraph: SharePreview.#openGraph({ title: PLATFORM_TITLE, description: WebAppBrand.DESCRIPTION }),
      twitter: SharePreview.#twitter({ title: PLATFORM_TITLE, description: WebAppBrand.DESCRIPTION }),
    };
  }

  /** 콘텐츠의 미리보기 재료 — 링크로 여는 것과 같은 규칙(LinkedContentReader: 비공개도 포함, 예약 시각 전은 null).
   *  예전에는 로그인 없는 연결로 읽어서 비공개 콘텐츠를 공유하면 콘텐츠를 못 찾고 사이트 기본 그림이 나왔습니다.
   *  그림은 화면에 보이는 표지와 같게: 콘텐츠 배경이미지 → 없으면 그 채널의 기본 배경 이미지. */
  static async loadContent(contentId) {
    const data = await LinkedContentReader.load(contentId);
    if (!data) return null;
    const imageUrl = data.cover_image_url || (await SharePreview.#channelBackground(data.channel_id)) || "";
    return { title: data.title || "나눔", description: data.description || "", imageUrl };
  }

  /** 채널 기본 배경 이미지(site_settings.skin_image_url — 행 id = 채널 id, 채널 없으면 'default'). */
  static async #channelBackground(channelId) {
    if (!supabase) return null;
    const { data } = await supabase
      .from("site_settings")
      .select("skin_image_url")
      .eq("id", channelId ? String(channelId) : "default")
      .maybeSingle();
    return data?.skin_image_url || null;
  }

  /** 콘텐츠 공유 그림의 주소 — 표지에서 만든 표시를 주소에 넣어서, 표지가 다르면 주소도 다릅니다.
   *  카카오톡은 그림을 그림 주소별로 저장합니다. 주소가 늘 같으면 처음 받아 간 그림(예: 콘텐츠를 못 찾던 때의
   *  사이트 기본 그림)이 계속 나옵니다. */
  static imagePath({ path, imageUrl }) {
    const version = createHash("sha256").update(imageUrl || "default").digest("hex").slice(0, 12);
    return `${path}/share-image/${version}.jpg`;
  }

  /** 콘텐츠 하나의 제목·설명·그림. path = 콘텐츠 화면 주소(/theline/content/…).
   *  og:url(대표 주소)은 일부러 넣지 않습니다 — 넣으면 공유 링크의 새 표시(?v=…, ShareTarget.freshUrl)가 없는
   *  주소를 가리켜서, 미리보기를 대표 주소로 저장하는 앱은 예전 미리보기를 계속 쓸 수 있습니다. */
  static forContent({ title, description, imageUrl, path }) {
    const fullTitle = `${title} · ${PLATFORM_TITLE}`;
    const text = description || WebAppBrand.DESCRIPTION;
    const image = { url: SharePreview.imagePath({ path, imageUrl }), type: "image/jpeg", width: 1200, height: 630, alt: title };
    return {
      openGraph: { type: "article", locale: "ko_KR", siteName: PLATFORM_TITLE, title: fullTitle, description: text, images: [image] },
      twitter: { card: "summary_large_image", title: fullTitle, description: text, images: [image.url] },
    };
  }

  /** 미리보기 그림(JPG 1200×630) — 콘텐츠 배경이미지를 가운데 기준으로 맞춰 자르고, 없거나 못 읽으면 사이트 그림(isFallback). */
  static async contentImage(imageUrl) {
    const { default: sharp } = await import("sharp");
    const source = (imageUrl && (await SharePreview.#fetchBytes(imageUrl))) || null;
    if (source) {
      try {
        const bytes = await sharp(source).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 84 }).toBuffer();
        return { bytes, isFallback: false };
      } catch {
        // 깨진 이미지 — 아래 사이트 그림으로
      }
    }
    const bytes = await SharePreview.#fetchBytes(new URL(SharePreview.DEFAULT_IMAGE.url, SharePreview.siteUrl()).toString());
    return { bytes, isFallback: true };
  }

  static async #fetchBytes(url) {
    try {
      const res = await fetch(url);
      return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }

  static #openGraph({ title, description, image = SharePreview.DEFAULT_IMAGE, url, type = "website" }) {
    return {
      type,
      locale: "ko_KR",
      siteName: PLATFORM_TITLE,
      title,
      description,
      images: [image],
      ...(url ? { url } : {}),
    };
  }

  static #twitter({ title, description, image = SharePreview.DEFAULT_IMAGE }) {
    return { card: "summary_large_image", title, description, images: [image.url] };
  }
}
