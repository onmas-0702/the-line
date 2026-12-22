import BusinessIcon from "@/components/site/BusinessIcon";
import { PageLink, SectionTitle, SiteText, SloganHeader } from "@/components/site/SiteType";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineManagement.TITLE };

// 소개 > THE LINE 운영 — 문구는 lib/aboutTheLine.js, 글자 크기는 components/site/SiteType.js에서 고칩니다.
export default function ManagementPage() {
  return (
    <div className="pb-6">
      <SloganHeader slogan={TheLineManagement.SLOGAN} />

      <div className="space-y-20 px-4">
        {/* 주요사업 — 남색 원 아이콘과 이름. 휴대폰은 두 개씩, 넓은 화면은 네 개를 한 줄로. */}
        <section>
          <SectionTitle className="mb-6 sm:mb-10">주요사업</SectionTitle>
          <ul className="grid grid-cols-2 gap-y-8 sm:grid-cols-4">
            {TheLineManagement.BUSINESSES.map((business) => (
              <li key={business.key} className="flex flex-col items-center text-center">
                <BusinessIcon name={business.key} className="h-[6.46rem] w-[6.46rem] sm:h-[7.37rem] sm:w-[7.37rem]" />
                <p className={`mt-3 break-keep ${SiteText.iconLabel}`}>{business.name}</p>
              </li>
            ))}
          </ul>
        </section>

        <PageLink href={AboutTheLine.PATH} title={AboutTheLine.TITLE} direction="prev" />
      </div>
    </div>
  );
}
