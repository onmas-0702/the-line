import { notFound } from "next/navigation";
import MyPageSectionView from "@/components/mypage/MyPageSectionView";
import { ServerFeatures } from "@/lib/featuresServer";
import { MyPageMenu } from "@/lib/myPage";
import { PageGuard } from "@/lib/pageGuard";

// /mypage/{key} — 메뉴는 MyPageMenu.ALL_SECTIONS에, 화면은 components/mypage/sections.js에 등록합니다.
export default async function MyPageSectionPage({ params }) {
  const { section: key } = await params;
  const section = MyPageMenu.find(key, await ServerFeatures.current());
  if (!section) notFound();
  await PageGuard.requireSignIn(section.path);
  return <MyPageSectionView sectionKey={key} />;
}
