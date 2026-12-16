import Link from "next/link";

export default function PublicNotFound() {
  return (
    <section className="band studio-status">
      <div className="wrap">
        <h1>페이지를 찾을 수 없습니다</h1>
        <p>주소를 확인하거나 홈으로 돌아가 주세요</p>
        <Link className="button" href="/">
          홈으로 돌아가기
        </Link>
      </div>
    </section>
  );
}
