import type { StudioCatalog } from "../../lib/studio/catalog.ts";

const accounts = [
  {
    slug: "songs-at-11pm",
    accountName: "채이",
    handle: "songs.at.11pm",
    category: "SINGER-SONGWRITER",
    cardCategory: "음악",
    field: "음악",
    tagline: "밤 11시에 쓰고 부르는 노래",
    image: "inf_song.jpg",
    alt: "기타 줄을 짚은 손",
  },
  {
    slug: "babwoosung",
    accountName: "밥우성",
    handle: "babwoosung",
    category: "CHEF",
    cardCategory: "요리",
    field: "요리",
    tagline: "종이컵 하나로 재는 20분 집밥",
    image: "inf_bab.jpg",
    alt: "앞치마를 두른 밥우성의 얼굴 사진",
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
    accountName: "Kasia Rumieniec",
    handle: "kasiarumieniec",
    category: "MODEL",
    cardCategory: "모델",
    field: "K-뷰티",
    tagline: "폴란드 모델이 고르는 K-뷰티",
    image: "inf_kasia.jpg",
    alt: "Kasia Rumieniec의 얼굴 사진",
  },
  {
    slug: "editor-dohyun",
    accountName: "편집자 도현",
    handle: "editor.dohyun",
    category: "EDITOR",
    cardCategory: "편집",
    field: "영상 편집",
    image: "inf_dohyun.jpg",
    alt: "편집 화면 앞 자판 위의 두 손",
  },
];

const still = (name: string) => ({
  src: "/studio/" + name + ".jpg",
  alt: "",
  width: 562,
  height: 1000,
});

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
        parts: [],
      })),
      cast: [],
    },
  ],
  people: accounts.map((account) => ({
    ...account,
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
      homeIntro: "AI 드라마를 릴스로 한 편씩 올립니다",
      workIntro: "릴스 · 1화부터 차례로",
    },
    {
      platform: "youtube",
      handle: "@aio.make.studio",
      label: "유튜브",
      profileUrl: "https://www.youtube.com/@aio.make.studio",
      homeIntro: "AI 드라마를 쇼츠로 한 편씩 올리고 한 화 전체도 올립니다",
      workIntro: "쇼츠 · 1화부터 차례로",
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
      description: "홈페이지 · 브랜드 영상 · SNS 광고 제작",
    },
  ],
};
