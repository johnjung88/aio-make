import "server-only";
import type { StudioCatalog, StudioPart } from "../../lib/studio/catalog.ts";

const accounts = [
  {
    slug: "songs-at-11pm",
    accountName: "채이",
    handle: "songs.at.11pm",
    category: "SINGER",
    cardCategory: "음악",
    field: "음악",
    tagline: "밤 11시에 쓰고 부르는 노래",
    image: "inf_song.jpg",
    alt: "기타 줄을 짚은 손",
  },
  {
    slug: "babwoosung",
    accountName: "우성",
    handle: "babwoosung",
    category: "CHEF",
    cardCategory: "요리",
    field: "요리",
    tagline: "종이컵 하나로 재는 20분 집밥",
    image: "inf_bab.jpg",
    alt: "앞치마를 두른 우성의 얼굴 사진",
    intro: "집밥 요리를 다루는 인플루언서",
    specialty: "집밥 레시피",
    topics: ["20분 집밥", "종이컵 계량", "무쇠 팬"],
    bio: [
      "「밥은?」 하고 물으며 20분 만에 한 끼를 차립니다",
      "종이컵으로 재고 무쇠 팬에 넣는 순서를 보여 줍니다",
    ],
  },
  {
    slug: "kasiarumieniec",
    accountName: "카샤",
    handle: "kasiarumieniec",
    category: "MODEL",
    cardCategory: "모델",
    field: "K-뷰티",
    tagline: "폴란드 모델이 고르는 K-뷰티",
    image: "inf_kasia.jpg",
    alt: "카샤의 얼굴 사진",
  },
  {
    slug: "editor-dohyun",
    accountName: "도현",
    handle: "editor.dohyun",
    category: "EDITOR",
    cardCategory: "편집",
    field: "영상 편집",
    image: "inf_dohyun.jpg",
    alt: "편집 화면 앞 자판 위의 두 손",
  },
  {
    slug: "sera",
    accountName: "세라",
    handle: "again.sera",
    category: "CREATOR",
    cardCategory: "크리에이터",
    field: "크리에이터",
    image: "inf_sera.jpg",
    alt: "세라의 얼굴 사진",
    inquiryEligible: false,
  },
];

const still = (name: string) => ({
  src: "/studio/" + name + ".jpg",
  alt: "",
  width: 562,
  height: 1000,
});

// 의장 12/18 01:38 「1화 1편은 sns 에 게시 / 2편은 사이트에서 등록」 · 00:03 「1편은 … 새벽중 개시. 2편부터는 매일 오후 7시 30분」
// 1편은 SNS 게시 편이지만 첫 편이라 사이트에도 2편과 함께 지금 연다(2편만 열리고 1편이 잠기면 거꾸로 보임 — 의장 12/18 02시 지적).
// N+1편은 N편 SNS 게시 때 사이트에 먼저 연다(3편 = 12/18 19:30 … 14편 = 12/29 19:30)
const firstSiteOpen = "2026-12-18T02:00:00+09:00";
// 1편 SNS 실제 게시: 유튜브 02:03 · 틱톡 02:07 · 스레드 02:08 · 인스타 02:10(네 곳 다 올라간 때)
const firstSns = "2026-12-18T02:10:00+09:00";
const firstEpisodeParts: StudioPart[] = Array.from(
  { length: 14 },
  (_, index) => {
    const number = index + 1;
    return {
      number,
      published: true,
      publishedAt:
        number <= 2
          ? firstSiteOpen
          : "2026-12-" + (15 + number) + "T19:30:00+09:00",
      snsScheduledAt:
        number === 1
          ? firstSns
          : "2026-12-" + (16 + number) + "T19:30:00+09:00",
    };
  },
);

export const studioCatalog: StudioCatalog = {
  works: [
    {
      slug: "ai-boyfriend",
      title: "남자친구가 나를 AI로 바꿨다",
      titleApproval: "pending",
      titleLines: ["남자친구가 나를", "AI로 바꿨다"],
      logline: [
        "결혼 발표 방송, 신부는 내 얼굴을 한 AI였다",
        "진짜는 나라고 하자 나만 쫓겨났다",
      ],
      poster: {
        src: "/studio/s06.jpg",
        alt: "결혼 발표 방송 소파에 나란히 앉은 두 사람",
        width: 675,
        height: 1200,
      },
      heroStills: ["w_night", "w_kitchen", "s12", "w_enter"].map(still),
      cardStills: ["s17", "s19", "s10"].map(still),
      genre: "드라마",
      locale: "ko",
      aspect: "vertical",
      season: 1,
      synopsis: [
        "세라는 작은 증명사진관에서 남의 얼굴을 찍고 보정한다",
        "7년 동안 둘이 함께 나오던 커플 채널에는 지금 세라 대신 AI 세라가 나온다",
        "그 채널 생방송에서 결혼 발표가 나오던 날, 진짜라고 밝힌 세라만 방송에서 쫓겨난다",
      ],
      preReleaseSynopsis: [
        "그녀는 작은 증명사진관에서 남의 얼굴을 찍고 보정한다",
        "7년 동안 둘이 함께 나오던 커플 채널에는 지금 그녀 대신 AI가 나온다",
        "그 채널 생방송에서 결혼 발표가 나오던 날, 진짜라고 밝힌 그녀만 방송에서 쫓겨난다",
      ],
      episodes: Array.from({ length: 5 }, (_, i) => ({
        number: i + 1,
        stage: i === 0 ? "in-production" : "planned",
        // 의장 12/18 03:3x 「추천대로」 — 1화 제목(A03 `2612-A03-015_1화제목.txt`)
        ...(i === 0 ? { title: "7년간의 마침표" } : {}),
        parts: i === 0 ? firstEpisodeParts : [],
        mediaSource: i === 0 ? "episode-env" : undefined,
        expectedParts: i === 0 ? firstEpisodeParts.length : undefined,
        // 의장 12/28 「3. 응」 — 1화 전체 영상은 14편 SNS 게시 시각(12/30 19:30)부터
        ...(i === 0
          ? {
              fullVideo: {
                published: true as const,
                publishedAt: "2026-12-30T19:30:00+09:00",
                youtubeId: "gNg7-7erfC8",
                thumbnail: {
                  src: "/studio/ep1-full.jpg",
                  alt: "",
                  width: 360,
                  height: 640,
                },
              },
            }
          : {}),
      })),
      cast: [],
    },
  ],
  people: accounts.map((account) => ({
    ...account,
    inquiryEligible: account.inquiryEligible ?? true,
    portrait: {
      src: "/studio/" + account.image,
      alt: account.alt,
      width: 720,
      height: 720,
    },
    profileUrl: "https://www.instagram.com/" + account.handle + "/",
    exposure: "account",
    detailReady: false,
    posts: [],
    appearances: [],
  })),
  channels: [
    {
      platform: "instagram",
      handle: "@aio.make.studio",
      label: "인스타그램",
      profileUrl: "https://www.instagram.com/aio.make.studio/",
      followLabel: "인스타그램에서 팔로우",
    },
    {
      platform: "youtube",
      handle: "@aio.make.studio",
      label: "유튜브",
      profileUrl: "https://www.youtube.com/@aio.make.studio",
      followLabel: "유튜브에서 구독",
    },
    {
      platform: "tiktok",
      handle: "@aiomakestudio",
      label: "틱톡",
      profileUrl: "https://www.tiktok.com/@aiomakestudio",
      followLabel: "틱톡에서 팔로우",
    },
  ],
  partners: [
    {
      name: "볼앤테일",
      homeUrl: "https://ball-tail.com",
      inquiryUrl: "https://ball-tail.com/contact/",
      thumbnail: {
        src: "/studio/site_bt.jpg",
        alt: "볼앤테일 웹툰 화면",
        width: 1000,
        height: 453,
      },
      heading: "웹툰 및 애니메이션 문의는 볼앤테일",
      description: "축구 웹툰 · 애니메이션",
    },
    {
      name: "콘텐츠클리닉",
      homeUrl: "https://contents-clinic.com",
      inquiryUrl: "https://contents-clinic.com",
      thumbnail: {
        src: "/studio/site_cc.jpg",
        alt: "콘텐츠클리닉 사이트 첫 화면",
        width: 1000,
        height: 447,
      },
      heading: "콘텐츠 제작 문의는 콘텐츠클리닉",
      description: "홈페이지 및 브랜드, SNS 광고 제작",
    },
  ],
};
