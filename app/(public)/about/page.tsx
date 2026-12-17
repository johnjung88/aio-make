import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { PartnerCards } from "@/components/studio/cards";
import { ReleaseRefresh } from "@/components/studio/release-refresh";
import {
  episodeLabel,
  nextEpisodeRelease,
  studioWorks,
} from "@/lib/studio/catalog";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "소개",
  "AIO MAKE STUDIO는 드라마, 영화, 예능 콘텐츠를 제작하고 AI 인플루언서를 운영합니다",
  "/about",
);

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const [work] = studioWorks();
  const now = Date.now();
  return (
    <div className={styles.page}>
      <ReleaseRefresh
        checkedAt={now}
        nextAt={nextEpisodeRelease(work.episodes, now)}
      />
      <section className="ab" aria-labelledby="h-top">
        <div className="tx">
          <h1 id="h-top" className="up">
            <span className="l1">
              <span className="nw">드라마, 영화, 예능</span>{" "}
              <span className="nw">콘텐츠 제작</span>
            </span>
            <span className="l2">AI 인플루언서 운영</span>
          </h1>
          <div>
            <p className="lede">
              AIO MAKE STUDIO는 AI로 콘텐츠를 제작하고 AI 인플루언서를
              운영합니다
            </p>
          </div>
        </div>
        <div className="reel">
          <div className="rl">
            <div className="fr f0" style={{ "--i": "0" } as CSSProperties}>
              <Image
                src="/studio/about-s16.jpg"
                alt="밤 사진관에서 전화를 받는 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
            <div className="fr f1" style={{ "--i": "1" } as CSSProperties}>
              <Image
                src="/studio/s10.jpg"
                alt="증명사진처럼 정면으로 선 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
            <div className="fr f2" style={{ "--i": "2" } as CSSProperties}>
              <Image
                src="/studio/about-s01.jpg"
                alt="꽃 배경 앞에서 웃으며 인사하는 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
            <div className="fr f3" style={{ "--i": "3" } as CSSProperties}>
              <Image
                src="/studio/about-s18.jpg"
                alt="밤 부스에서 카메라를 보며 웃는 사람"
                width={562}
                height={1000}
                priority
                unoptimized
              />
            </div>
            <div className="fr f2" style={{ "--i": "4" } as CSSProperties}>
              <Image
                src="/studio/about-s13.jpg"
                alt="밝은 주방에서 정면을 보고 말하는 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
            <div className="fr f1" style={{ "--i": "5" } as CSSProperties}>
              <Image
                src="/studio/about-s09.jpg"
                alt="사진관 카운터에서 말하며 웃는 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
            <div className="fr f0" style={{ "--i": "6" } as CSSProperties}>
              <Image
                src="/studio/s17.jpg"
                alt="밤 사진관에서 폰을 내려다보는 사람"
                width={562}
                height={1000}
                unoptimized
              />
            </div>
          </div>
          <ul className="cast">
            <li>
              <Image
                src="/studio/inf_song.jpg"
                alt="기타 줄을 짚은 손"
                width={720}
                height={720}
                unoptimized
              />
            </li>
            <li>
              <Image
                src="/studio/inf_bab.jpg"
                alt="앞치마를 두른 우성의 얼굴 사진"
                width={720}
                height={720}
                unoptimized
              />
            </li>
            <li>
              <Image
                src="/studio/inf_kasia.jpg"
                alt="카샤의 얼굴 사진"
                width={720}
                height={720}
                unoptimized
              />
            </li>
            <li>
              <Image
                src="/studio/inf_dohyun.jpg"
                alt="편집 화면 앞 자판 위의 두 손"
                width={720}
                height={720}
                unoptimized
              />
            </li>
          </ul>
        </div>
      </section>

      <section className="band sec" aria-labelledby="h-do">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-do">AIO MAKE 소개</h2>
          </div>
          <div className="jobs">
            <article className="job">
              <Link
                className="jv"
                href="/works/ai-boyfriend"
                aria-label="작품 보기"
              >
                <span className="trio">
                  <span>
                    <Image
                      src="/studio/s19.jpg"
                      alt="사진관 앞 벽에 붙은 증명사진 한 장"
                      width={562}
                      height={1000}
                      unoptimized
                    />
                  </span>
                  <span>
                    <Image
                      src="/studio/about-s03.jpg"
                      alt="사진관 카운터 위 폰에 떠 있는 커플 채널 결혼 방송"
                      width={562}
                      height={1000}
                      unoptimized
                    />
                  </span>
                  <span>
                    <Image
                      src="/studio/about-s06.jpg"
                      alt="꽃 배경 앞 소파에서 폰을 보는 사람과 옆에서 굳은 표정으로 웃는 사람"
                      width={562}
                      height={1000}
                      unoptimized
                    />
                  </span>
                </span>
              </Link>
              <div className="jt">
                <p className="en">CONTENTS</p>
                <h3>
                  <span>콘텐츠 제작</span>
                </h3>
                <p className="jb">
                  <span>숏폼 및 롱폼 드라마와 영화, 예능까지 제작합니다</span>
                </p>
                <p className="wk">
                  첫 작품 《{work.title}》{" "}
                  <span style={{ whiteSpace: "nowrap" }}>
                    {episodeLabel(work.episodes[0], true)}
                  </span>
                </p>
                <Link className="more" href="/works/ai-boyfriend">
                  작품 보기
                </Link>
              </div>
            </article>
            <article className="job flip">
              <Link
                className="jv"
                href="/influencers"
                aria-label="AI 인플루언서 보기"
              >
                <ul className="four">
                  <li>
                    <Image
                      src="/studio/inf_song.jpg"
                      alt="기타 줄을 짚은 손"
                      width={720}
                      height={720}
                      unoptimized
                    />
                    <b>채이</b>
                    <span className="en">SINGER</span>
                  </li>
                  <li>
                    <Image
                      src="/studio/inf_bab.jpg"
                      alt="앞치마를 두른 우성의 얼굴 사진"
                      width={720}
                      height={720}
                      unoptimized
                    />
                    <b>우성</b>
                    <span className="en">CHEF</span>
                  </li>
                  <li>
                    <Image
                      src="/studio/inf_kasia.jpg"
                      alt="카샤의 얼굴 사진"
                      width={720}
                      height={720}
                      unoptimized
                    />
                    <b>카샤</b>
                    <span className="en">MODEL</span>
                  </li>
                  <li>
                    <Image
                      src="/studio/inf_dohyun.jpg"
                      alt="편집 화면 앞 자판 위의 두 손"
                      width={720}
                      height={720}
                      unoptimized
                    />
                    <b>도현</b>
                    <span className="en">EDITOR</span>
                  </li>
                </ul>
              </Link>
              <div className="jt">
                <p className="en">AI INFLUENCER</p>
                <h3>
                  <span>AI 인플루언서 운영</span>
                </h3>
                <p className="jb">
                  <span>
                    음악, 요리, K-뷰티 등 다양한 분야의 AI 인플루언서를
                    운영합니다
                  </span>
                </p>
                <Link className="more" href="/influencers">
                  AI 인플루언서 보기
                </Link>
              </div>
            </article>
          </div>
          <p className="next">
            <span className="en">NEXT</span>
            <svg
              viewBox="0 0 58 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect x="1" y="3" width={12} height={22} rx="2"></rect>
              <path
                d="M18 14h10M25 10.5l3.5 3.5-3.5 3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
              <rect x="33" y="6" width={24} height={16} rx="2"></rect>
            </svg>
            <span className="dn">가로형 드라마 · 영화 · 예능 준비 중</span>
          </p>
        </div>
      </section>

      <section className="band sec howsec" aria-labelledby="h-how">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-how">작품 보는 방법</h2>
          </div>
          <ol className="how">
            <li>
              <span className="hv" aria-hidden="true">
                <svg
                  viewBox="0 0 120 90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect
                    x="30"
                    y="16"
                    width={28}
                    height={50}
                    rx="5"
                    opacity=".35"
                  ></rect>
                  <rect
                    x="48"
                    y="8"
                    width={40}
                    height={72}
                    rx="7"
                    fill="#15151C"
                  ></rect>
                  <path d="M63 37v14l12-7z" fill="#A99BFF" stroke="none"></path>
                  <path
                    d="M55 70h26"
                    stroke="#A99BFF"
                    strokeLinecap="round"
                  ></path>
                  <path
                    d="M55 70h10"
                    stroke="#F4F3EF"
                    strokeWidth="3"
                    strokeLinecap="round"
                  ></path>
                </svg>
              </span>
              <span className="en">01</span>
              <h3>
                <span>릴스 · 쇼츠 · 틱톡</span>
              </h3>
              <p>
                <span className="dn">
                  새 편은 인스타그램 릴스, 유튜브 쇼츠, 틱톡에 먼저 공개합니다
                </span>
              </p>
            </li>
            <li>
              <span className="hv" aria-hidden="true">
                <svg
                  viewBox="0 0 120 90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="14" y="10" width={92} height={70} rx="7"></rect>
                  <path d="M14 22h92"></path>
                  <circle
                    cx="21"
                    cy="16"
                    r="1.6"
                    fill="currentColor"
                    stroke="none"
                  ></circle>
                  <circle
                    cx="27"
                    cy="16"
                    r="1.6"
                    fill="currentColor"
                    stroke="none"
                  ></circle>
                  <circle
                    cx="33"
                    cy="16"
                    r="1.6"
                    fill="currentColor"
                    stroke="none"
                  ></circle>
                  <rect
                    x="24"
                    y="30"
                    width={10}
                    height={14}
                    rx="2"
                    fill="#A99BFF"
                    stroke="none"
                  ></rect>
                  <path d="M40 37h52" strokeLinecap="round"></path>
                  <rect
                    x="24"
                    y="50"
                    width={10}
                    height={14}
                    rx="2"
                    opacity=".55"
                  ></rect>
                  <path
                    d="M40 57h40"
                    strokeLinecap="round"
                    opacity=".55"
                  ></path>
                  <rect
                    x="24"
                    y="68"
                    width={10}
                    height={6}
                    rx="1.5"
                    opacity=".3"
                  ></rect>
                  <path d="M40 71h30" strokeLinecap="round" opacity=".3"></path>
                </svg>
              </span>
              <span className="en">02</span>
              <h3>
                <span>홈페이지</span>
              </h3>
              <p>
                <span className="dn">
                  공개된 편을 1편부터 순서대로 볼 수 있습니다
                </span>
              </p>
            </li>
            <li>
              <span className="hv" aria-hidden="true">
                <svg
                  viewBox="0 0 120 90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect
                    x="8"
                    y="18"
                    width={104}
                    height={58}
                    rx="7"
                    fill="#15151C"
                  ></rect>
                  <path d="M54 37v18l15-9z" fill="#A99BFF" stroke="none"></path>
                  <path
                    d="M18 66h84"
                    stroke="#F4F3EF"
                    strokeWidth="3"
                    strokeLinecap="round"
                  ></path>
                  <path d="M42 84h36" strokeLinecap="round" opacity=".5"></path>
                </svg>
              </span>
              <span className="en">03</span>
              <h3>
                <span>전체 영상</span>
              </h3>
              <p>
                <span className="dn">
                  한 화가 끝나면 전체 영상을 유튜브와 홈페이지에 공개합니다
                </span>
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band sec" aria-labelledby="h-ai">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-ai">
              <span>AI 제작 안내</span>
            </h2>
          </div>
          <ul className="stmts">
            <li>
              <i aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"></path>
                  <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path>
                </svg>
              </i>
              <p>
                <span>모든 작품과 인물은 AI로 제작합니다</span>
              </p>
            </li>
            <li>
              <i aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="5" width={13} height={11} rx="1.5"></rect>
                  <path d="M6 19.5h5"></path>
                  <rect x="16" y="8" width={6} height={11} rx="1.5"></rect>
                </svg>
              </i>
              <p>
                <span>홈페이지와 SNS 계정에 AI 제작 사실을 표시합니다</span>
              </p>
            </li>
            <li>
              <i aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                >
                  <path d="M3 12.5V4h8.5l9.5 9.5-8.5 8.5z"></path>
                  <circle
                    cx="7.5"
                    cy="8.5"
                    r="1.4"
                    fill="currentColor"
                    stroke="none"
                  ></circle>
                </svg>
              </i>
              <p>
                <span>
                  협찬이나 광고가 들어간 콘텐츠에는 광고 표시를 합니다
                </span>
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section
        className="band sec"
        aria-labelledby="h-sis"
        style={{ paddingTop: "clamp(8px,1vw,16px)" }}
      >
        <div className="wrap">
          <div className="hd">
            <h2 id="h-sis">함께하는 사이트</h2>
          </div>
          <PartnerCards />
        </div>
      </section>

      <section
        className="band"
        aria-label="브랜드 협업으로"
        style={{ paddingBottom: "clamp(56px,7vw,104px)" }}
      >
        <div className="wrap">
          <div className="close">
            <div className="spot">
              <Image
                src="/studio/s12.jpg"
                alt="회색 배경지 앞 소프트박스와 삼각대 카메라 사이로 걸어 들어오는 사람"
                width={562}
                height={1000}
                unoptimized
              />
              <span
                className="gap"
                style={{ left: "3%", top: "84%", width: "40%", height: "11%" }}
                aria-hidden="true"
              ></span>
            </div>
            <div className="cl">
              <p>
                <span className="dn">
                  작품 속 협찬과 <span className="nw">AI 인플루언서</span> 광고
                  문의를 받습니다
                </span>
              </p>
              <Link className="btn" href="/brands">
                브랜드 협업
              </Link>
            </div>
            <div className="spot r">
              <Image
                src="/studio/w_kitchen.jpg"
                alt="주방 가스레인지의 냄비 앞에 선 사람과 식탁에 턱을 괸 사람"
                width={562}
                height={1000}
                unoptimized
              />
              <span
                className="gap"
                style={{ left: "3%", top: "73%", width: "36%", height: "8%" }}
                aria-hidden="true"
              ></span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
