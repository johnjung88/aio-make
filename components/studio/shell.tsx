import Image from "next/image";
import Link from "next/link";
import {
  BUSINESS_EMAIL,
  BUSINESS_INFO,
  BUSINESS_LEGAL_NAME,
  BUSINESS_TAX_ID,
} from "@/lib/business-info";
import {
  studioChannels,
  studioPartners,
  studioWorks,
  workHref,
  type StudioPlatform,
} from "@/lib/studio/catalog";
import { StudioMenu } from "./menu";

export function StudioChannelIcon({
  platform,
}: {
  platform: StudioPlatform;
}) {
  if (platform === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M14 3h3a4.5 4.5 0 0 0 4 4.5v3a7.4 7.4 0 0 1-4-1.4v6.4a5.5 5.5 0 1 1-5.5-5.5h.5v3h-.5a2.5 2.5 0 1 0 2.5 2.5z"
        />
      </svg>
    );
  }

  return platform === "instagram" ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.1" stroke="none" fill="currentColor" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.5" y="5" width="21" height="14" rx="4" fill="#FF0033" />
      <path d="M10 9v6l5.2-3z" fill="#fff" />
    </svg>
  );
}

const works = studioWorks();
const menuItems = [
  ["소개", "/about"],
  ["작품 보기", works.length === 1 ? workHref(works[0].slug) : "/works"],
  ["AI 인플루언서", "/influencers"],
  ["브랜드 협업", "/brands"],
  ["문의하기", "/contact"],
] as const;

function Logo() {
  return (
    <Link className="logo" href="/" aria-label="AIO MAKE STUDIO 메인">
      <Image
        src="/studio/logo.png"
        width={243}
        height={19}
        alt="AIO MAKE STUDIO"
        unoptimized
      />
    </Link>
  );
}

function Links({ label, className }: { label: string; className?: string }) {
  return (
    <nav className={className} aria-label={label}>
      {menuItems.map(([text, href]) => (
        <a href={href} key={href}>
          {text}
        </a>
      ))}
    </nav>
  );
}

export function StudioHeader() {
  return (
    <header className="top">
      <div className="in">
        <Logo />
        <Links label="메뉴" className="nav" />
        <StudioMenu items={menuItems} />
      </div>
    </header>
  );
}

export function StudioFooter() {
  return (
    <footer className="foot band">
      <div className="wrap">
        <div className="fcols">
          <div>
            <Logo />
            <Links label="바닥 메뉴" />
          </div>
          <div className="fl">
            {studioChannels.map((channel) => (
              <a
                className="ext"
                key={channel.platform}
                href={channel.profileUrl}
                target="_blank"
                rel="noopener"
              >
                <StudioChannelIcon platform={channel.platform} />
                {channel.label} {channel.handle}
              </a>
            ))}
          </div>
          <div className="fl">
            <p className="fh">함께하는 사이트</p>
            {studioPartners.map((partner) => (
              <a
                className="ext"
                href={partner.homeUrl}
                key={partner.name}
                target="_blank"
                rel="noopener"
              >
                {partner.name}
              </a>
            ))}
          </div>
        </div>
        <div className="fbot">
          <div className="legal">
            <a href="/privacy">개인정보처리방침</a>
            <a href="/terms">이용약관</a>
          </div>
          <details className="bizd">
            <summary>
              사업자 정보
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <p className="biz">
              <span>사업자명: {BUSINESS_LEGAL_NAME}</span>
              <span>사업자번호: {BUSINESS_TAX_ID}</span>
              <span>{BUSINESS_INFO[1]}</span>
              <span>{BUSINESS_INFO[2]}</span>
              <span>이메일: {BUSINESS_EMAIL}</span>
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}
