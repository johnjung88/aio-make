import Image from "next/image";
import Link from "next/link";
import {
  personHref,
  publicPerson,
  studioPartners,
  type StudioImage,
  type StudioPerson,
  type StudioPart,
} from "@/lib/studio/catalog";
import { StudioChannelIcon } from "./shell";

export function StudioPicture({
  image,
  priority = false,
  sizes,
}: {
  image: StudioImage;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width ?? 720}
      height={image.height ?? 720}
      priority={priority}
      sizes={sizes}
      unoptimized
    />
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3.5v17l14-8.5z" />
    </svg>
  );
}

export function SectionHeading({
  id,
  title,
  kicker,
  sub,
}: {
  id: string;
  title: string;
  kicker?: string;
  sub?: string;
}) {
  return (
    <div className="hd">
      {kicker && <p className="kick">{kicker}</p>}
      <h2 id={id}>{title}</h2>
      {sub && <p className="sub">{sub}</p>}
    </div>
  );
}

export function PersonCard({
  person,
  heading: Heading = "h3",
}: {
  person: StudioPerson;
  heading?: "h2" | "h3";
}) {
  const detail = publicPerson(person.slug);
  const content = (
    <>
      <div className="pic">
        {person.portrait && <StudioPicture image={person.portrait} />}
      </div>
      <span className="tg">{person.category}</span>
      <Heading>{person.accountName}</Heading>
      <p className="hn">@{person.handle}</p>
      <p className="one">{person.cardCategory}</p>
    </>
  );

  return detail ? (
    <Link className="pp" href={personHref(person.slug)}>
      {content}
      <span className="ig">인물 보기</span>
    </Link>
  ) : (
    <a href={person.profileUrl} target="_blank" rel="noopener" className="pp">
      {content}
      <span className="ig ext">
        <StudioChannelIcon platform="instagram" />
        인스타그램에서 보기
      </span>
    </a>
  );
}

export function VideoCard({
  part,
  label,
  href,
  external = false,
}: {
  part: StudioPart;
  label: string;
  href: string;
  external?: boolean;
}) {
  const content = (
    <>
      <div className="pic">
        {part.thumbnail && <StudioPicture image={part.thumbnail} />}
        <span className="tri">
          <PlayIcon />
        </span>
      </div>
      <p>
        {label}
        {part.adDisclosure && " · 광고"}
      </p>
    </>
  );
  return external ? (
    <a className="vid" target="_blank" rel="noopener" href={href}>
      {content}
    </a>
  ) : (
    <Link className="vid" href={href}>
      {content}
    </Link>
  );
}

export function PartnerCards({ reverse = false }: { reverse?: boolean }) {
  const partners = reverse ? [...studioPartners].reverse() : studioPartners;
  return (
    <ul className="routes">
      {partners.map((partner) => (
        <li key={partner.name}>
          <a
            className="rt"
            href={partner.inquiryUrl}
            target="_blank"
            rel="noopener"
          >
            <span className="th">
              <StudioPicture image={partner.thumbnail} />
            </span>
            <span>
              <b className="ext">{partner.heading}</b>
              <span>{partner.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
