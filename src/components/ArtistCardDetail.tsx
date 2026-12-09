import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Card } from "../types/Card";
import type { Artist } from "../types/Artist";
import { getCommunityById } from "../data/communities";
import { getArtistById } from "../data/artists";
import HoloCard from "./cards/HoloCard";
import { CommunityAvatar, Flag } from "./cards/CommunityCard";
import { Reveal } from "./motion";
import { cn } from "@/lib/utils";

interface ArtistCardDetailProps {
  card: Card;
  className?: string;
}

/** Gallery tile: holographic card + community / artist caption, links to /card/:id. Adapts to `.on-dark`. */
const ArtistCardDetail: React.FC<ArtistCardDetailProps> = ({ card, className }) => {
  const community = getCommunityById(card.communityId);
  const artistName = getArtistById(card.artist)?.username ?? card.artist;

  return (
    <Link to={`/card/${card.id}`} className={cn("group block", className)}>
      <HoloCard
        src={card.imageUrl}
        alt={card.title || `${card.communityName} - ${card.number}`}
        orientation={card.orientation}
      />
      <div className='mt-3 flex items-center gap-3 px-1'>
        {community && <CommunityAvatar community={community} className='h-8 w-8 shrink-0 text-xs ring-gray-100' />}
        <div className='min-w-0 flex-1'>
          <div className='truncate text-sm font-extrabold text-foreground decoration-2 underline-offset-2 group-hover:underline'>
            {card.communityName}
          </div>
          <div className='truncate text-xs text-muted-foreground'>por {artistName}</div>
        </div>
        <span className='shrink-0 font-display text-xs text-muted-foreground'>{card.number}</span>
      </div>
    </Link>
  );
};

/**
 * Masonry-ish gallery: landscape cards span 2 columns, portrait 1, so rows end up with
 * similar heights; grid-flow-dense backfills gaps. (CSS columns would break HoloCard's 3D.)
 */
export function CardGrid({ cards, className }: { cards: Card[]; className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-flow-dense grid-cols-2 items-start gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5 md:gap-y-10 xl:grid-cols-6",
        className
      )}
    >
      {cards.map((card, i) => (
        <Reveal
          key={card.id}
          className={cn(card.orientation === "landscape" && "col-span-2")}
          distance={20}
          duration={0.5}
          delay={(i % 4) * 0.06}
        >
          <ArtistCardDetail card={card} />
        </Reveal>
      ))}
    </div>
  );
}

/** Compact artist link row (avatar, name, country, progress). Adapts to `.on-dark`. */
export function ArtistRow({ artist, className }: { artist: Artist; className?: string }) {
  return (
    <Link to={`/artist/${artist.id}`} className={cn("card card-hover group flex items-center gap-3 p-3 pr-4", className)}>
      <img
        src={artist.profileImage}
        alt=''
        loading='lazy'
        decoding='async'
        className='h-11 w-11 shrink-0 rounded-full bg-gray-100 object-cover ring-2 ring-gray-100'
      />
      <div className='min-w-0 flex-1'>
        <div className='truncate font-extrabold text-foreground'>{artist.username}</div>
        <div className='flex items-center gap-1.5 truncate text-sm text-muted-foreground'>
          <Flag country={artist.countryName} className='shrink-0 text-xs' />
          <span className='truncate'>
            {artist.countryName} · {artist.completedCards}/{artist.totalCards} cards
          </span>
        </div>
      </div>
      <ArrowUpRight className='h-4 w-4 shrink-0 text-muted-foreground transition duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground' />
    </Link>
  );
}

export default ArtistCardDetail;
