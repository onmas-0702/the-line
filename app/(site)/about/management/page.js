import BusinessIllustration from "@/components/site/BusinessIllustration";
import { PageHeader, PageLink, SectionHeader, SiteText } from "@/components/site/SiteType";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineManagement.TITLE };

// 소개 > THE LINE 운영 — 문구는 lib/aboutTheLine.js, 글자 크기는 components/site/SiteType.js에서 고칩니다.
export default function ManagementPage() {
  return (
    <div className="px-4 pb-6">
      <PageHeader eyebrow={TheLineManagement.TITLE} lines={[TheLineManagement.PRINCIPLE]} />

      <div className="space-y-16">
        {/* 주요사업 — 가로로 이어지는 한 줄 위에 선 그림이 서 있고, 그 아래에 이름. */}
        <section>
          <SectionHeader tag="BUSINESS" title="주요사업" className="mb-8" />
          <ul className="grid grid-cols-2 gap-y-12">
            {TheLineManagement.BUSINESSES.map((business) => (
              <li key={business.key}>
                <div className="border-b border-night-300">
                  <BusinessIllustration name={business.key} className="block h-28 w-auto sm:h-44" />
                </div>
                <p className={`mt-4 break-keep pr-2 ${SiteText.item}`}>{business.name}</p>
              </li>
            ))}
          </ul>
        </section>

        <PageLink href={AboutTheLine.PATH} title={AboutTheLine.TITLE} direction="prev" />
      </div>
    </div>
  );
}
