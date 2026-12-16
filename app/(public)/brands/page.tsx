import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";
import Link from "next/link";
import { PartnerCards } from "@/components/studio/cards";
import type { CSSProperties } from "react";
import styles from "./brands.module.css";

export const metadata = pageMetadata(
  "브랜드 협업",
  "작품 속 협찬과 AI 인플루언서 광고를 진행합니다 브랜드에 맞는 협업 방식을 제안해 드립니다",
  "/brands",
);

export default function BrandsPage() {
  return (
    <div className={styles.page}>
      <section className="band bhero" aria-labelledby="h-top">
        <div className="wrap hg">
          <div className="tx">
            <h1 className="pname" id="h-top">
              브랜드 협업
            </h1>
            <p className="bigl">
              <span className="up">제품은 소품으로</span>
              <span>매장은 배경으로</span>
            </p>
            <p className="subl">
              <span className="up">
                작품 속 협찬과 AI 인플루언서 광고를 진행합니다
              </span>
            </p>
            <Link className="btn cta" href="/contact">
              협업 문의하기
            </Link>
          </div>
          <div className="set">
            <div className="frame">
              <Image
                src="/studio/s12.jpg"
                alt="왼쪽에 소프트박스 조명과 의자, 오른쪽에 삼각대 카메라가 놓인 사진관 촬영 자리로 걸어 들어오는 사람"
                width={562}
                height={1000}
                priority
                unoptimized
              />
              <span
                className="spot r"
                style={{ "--x": "13%", "--y": "21%" } as CSSProperties}
              >
                <i></i>
                <b className="dn">조명</b>
              </span>
              <span
                className="spot l"
                style={{ "--x": "79%", "--y": "50%" } as CSSProperties}
              >
                <i></i>
                <b className="dn">카메라</b>
              </span>
              <span
                className="spot r"
                style={{ "--x": "20%", "--y": "82%" } as CSSProperties}
              >
                <i></i>
                <b className="dn">의자</b>
              </span>
            </div>
            <p className="legend">
              <i aria-hidden="true"></i>
              <span>제품 노출 예시</span>
            </p>
            <div className="pcard">
              <Image
                src="/studio/brands-inf_bab.jpg"
                alt="앞치마를 두른 밥우성의 얼굴 사진"
                width={480}
                height={480}
                unoptimized
              />
              <div>
                <b>밥우성</b>
                <span className="hn">@babwoosung</span>
                <span className="tg">CHEF</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band sec" aria-labelledby="h-kinds">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-kinds">
              <span>협업 방식</span>
            </h2>
          </div>
          <article className="kd a">
            <div className="tx">
              <span className="n" aria-hidden="true">
                01
              </span>
              <h3>
                <span>작품 속 협찬</span>
              </h3>
              <p className="one">
                <span className="dn">
                  브랜드의 제품과 매장을 드라마 장면에 담습니다
                </span>
              </p>
              <p className="note">
                <span className="dn">
                  협찬은 앞으로 제작하는 화에 반영됩니다
                </span>
              </p>
              <div className="kl">
                <Link className="more" href="/works/ai-boyfriend">
                  작품 보기
                </Link>
              </div>
            </div>
            <div>
              <p className="fit">
                <span>협찬 장면 예시</span>
              </p>
              <ul className="scenes scroller">
                <li className="sc">
                  <Image
                    src="/studio/brands-spot_studio.jpg"
                    alt="소프트박스 조명과 삼각대 카메라 사이 회색 배경지 앞에 선 사람"
                    width={600}
                    height={800}
                    unoptimized
                  />
                  <span className="ep">1화 장면</span>
                  <span className="cap">
                    <i aria-hidden="true"></i>
                    <span className="up">
                      <b>사진관 —</b> <em>조명, 카메라</em>
                    </span>
                  </span>
                </li>
                <li className="sc">
                  <Image
                    src="/studio/brands-spot_kitchen.jpg"
                    alt="주방 무쇠 냄비 앞에 선 사람과 식탁에 턱을 괴고 앉은 사람"
                    width={600}
                    height={800}
                    unoptimized
                  />
                  <span className="ep">1화 장면</span>
                  <span className="cap">
                    <i aria-hidden="true"></i>
                    <span className="up">
                      <b>주방 —</b> <em>조리 도구, 식재료</em>
                    </span>
                  </span>
                </li>
                <li className="sc">
                  <Image
                    src="/studio/brands-spot_live.jpg"
                    alt="꽃 배경 앞 소파에 나란히 앉은 두 사람"
                    width={600}
                    height={800}
                    unoptimized
                  />
                  <span className="ep">1화 장면</span>
                  <span className="cap">
                    <i aria-hidden="true"></i>
                    <span className="up">
                      <b>방송 세트 —</b> <em>소파, 꽃</em>
                    </span>
                  </span>
                </li>
              </ul>
              <div className="dots" aria-hidden="true"></div>
            </div>
          </article>
          <article className="kd b">
            <div className="tx">
              <span className="n" aria-hidden="true">
                02
              </span>
              <h3>
                <span>AI 인플루언서 광고</span>
              </h3>
              <p className="one">
                <span className="dn">
                  제품과 분야가 맞는 AI 인플루언서가 자신의 계정에서 소개합니다
                </span>
              </p>
              <div className="kl">
                <Link className="more" href="/influencers">
                  AI 인플루언서 보기
                </Link>
              </div>
            </div>
            <ul className="ppl">
              <li>
                <Image
                  src="/studio/brands-inf_song.jpg"
                  alt="기타 줄을 짚은 손"
                  width={480}
                  height={480}
                  unoptimized
                />
                <b>밤 11시의 노래</b>
                <span className="dn">음악</span>
              </li>
              <li>
                <Image
                  src="/studio/brands-inf_bab.jpg"
                  alt="앞치마를 두른 밥우성의 얼굴 사진"
                  width={480}
                  height={480}
                  unoptimized
                />
                <b>밥우성</b>
                <span className="dn">요리</span>
              </li>
              <li>
                <Image
                  src="/studio/brands-inf_kasia.jpg"
                  alt="Kasia Rumieniec의 얼굴 사진"
                  width={480}
                  height={480}
                  unoptimized
                />
                <b>Kasia Rumieniec</b>
                <span className="dn">K-뷰티</span>
              </li>
              <li>
                <Image
                  src="/studio/brands-inf_dohyun.jpg"
                  alt="편집 화면 앞 자판 위의 두 손"
                  width={480}
                  height={480}
                  unoptimized
                />
                <b>편집자 도현</b>
                <span className="dn">영상 편집</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="band route" aria-labelledby="h-route">
        <div className="wrap">
          <h2 id="h-route">
            <span>그 밖의 문의</span>
          </h2>
          <PartnerCards reverse />
        </div>
      </section>

      <section className="band sec stepsec" aria-labelledby="h-steps">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-steps">진행 순서</h2>
          </div>
          <ol className="flow">
            <li>
              <span className="ic" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 5h16v11H9l-5 4z"></path>
                  <path d="M8 9.5h8M8 12.5h5"></path>
                </svg>
              </span>
              <span className="no">01</span>
              <h3>
                <span>문의</span>
              </h3>
              <p>
                <span className="dn">브랜드와 제품 정보를 보내 주세요</span>
              </p>
            </li>
            <li>
              <span className="ic" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="7.5" height={13} rx="1.5"></rect>
                  <rect x="13.5" y="4" width="7.5" height={13} rx="1.5"></rect>
                  <path d="M15.6 19.5l1.6 1.6 3-3"></path>
                </svg>
              </span>
              <span className="no">02</span>
              <h3>
                <span>제안</span>
              </h3>
              <p>
                <span className="dn">
                  어울리는 작품과 인플루언서를 추천해 드립니다
                </span>
              </p>
            </li>
            <li>
              <span className="ic" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="9" width={18} height={11} rx="1.5"></rect>
                  <path d="M3 9l2.2-4.8 3.6 1.6L6.6 9M11 9l2.2-4.8 3.6 1.6L14.6 9"></path>
                </svg>
              </span>
              <span className="no">03</span>
              <h3>
                <span>제작</span>
              </h3>
              <p>
                <span className="dn">협의한 내용대로 콘텐츠를 제작합니다</span>
              </p>
            </li>
            <li>
              <span className="ic" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="6" y="2.5" width={12} height={19} rx="2.5"></rect>
                  <path d="M10.5 9.5v5l4-2.5z"></path>
                </svg>
              </span>
              <span className="no">04</span>
              <h3>
                <span>공개</span>
              </h3>
              <p>
                <span className="dn">광고 표시와 함께 공개합니다</span>
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band sec" aria-labelledby="h-rules">
        <div className="wrap">
          <div className="hd">
            <h2 id="h-rules">
              <span>표시 기준</span>
            </h2>
          </div>
          <div className="disc">
            <ul className="rules">
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 10v4h3l7 4.5v-13L6 10z"></path>
                  <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"></path>
                </svg>
                <p>
                  <span className="dn">
                    협찬이나 광고가 들어간 콘텐츠에는 ‘광고’ 표시를 합니다
                  </span>
                </p>
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"></path>
                  <path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path>
                </svg>
                <p>
                  <span className="dn">
                    모든 콘텐츠에 AI 제작 사실을 표시합니다
                  </span>
                </p>
              </li>
            </ul>
            <figure className="mock" style={{ margin: "0" }}>
              <div className="handset">
                <div className="scr">
                  <Image
                    src="/studio/brands-ad_kitchen.jpg"
                    alt="밝은 주방에서 앞치마를 두르고 정면을 보며 말하는 사람"
                    width={540}
                    height={960}
                    unoptimized
                  />
                  <span className="adtag">광고</span>
                  <span className="aibar">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"></path>
                    </svg>
                    <span className="up">AI로 만든 인물입니다</span>
                  </span>
                </div>
              </div>
              <figcaption className="cap">
                <span>표시 예시</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="band sec endsec" aria-labelledby="h-end">
        <div className="wrap">
          <div className="endb">
            <div>
              <h2 id="h-end">
                <span className="up">브랜드에 맞는 협업 방식을</span>
                <span className="l2">제안해 드립니다</span>
              </h2>
              <Link className="btn" href="/contact">
                협업 문의하기
              </Link>
            </div>
            <div className="frames" aria-hidden="true">
              <span>
                <span
                  className="spot"
                  style={{ "--x": "40%", "--y": "62%" } as CSSProperties}
                >
                  <i></i>
                </span>
              </span>
              <span>
                <span
                  className="spot"
                  style={{ "--x": "58%", "--y": "38%" } as CSSProperties}
                >
                  <i></i>
                </span>
              </span>
              <span>
                <span
                  className="spot"
                  style={{ "--x": "45%", "--y": "74%" } as CSSProperties}
                >
                  <i></i>
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
