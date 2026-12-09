import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Community } from "@/types/Community";
import { flagCode } from "@/data/countries";
import { cn } from "@/lib/utils";

/** Deterministic warm gradient for communities without artwork. */
function fallbackGradient(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  // Aurora on Ink, shifted per community so placeholders don't look identical
  const x = 15 + (h % 50);
  return `radial-gradient(60% 80% at ${x}% 30%, rgba(247,147,26,.32), transparent 70%), radial-gradient(60% 60% at ${100 - x}% 90%, rgba(255,217,61,.16), transparent 70%), #0a0a0a`;
}

export function CommunityAvatar({ community, className }: { community: Community; className?: string }) {
  return community.avatarImage ? (
    <img
      src={community.avatarImage}
      alt={`${community.title} logo`}
      loading='lazy'
      decoding='async'
      className={cn("rounded-full bg-white object-cover ring-2 ring-white", className)}
    />
  ) : (
    <div
      className={cn("flex items-center justify-center rounded-full font-display text-white ring-2 ring-white", className)}
      style={{ background: fallbackGradient(community.id) }}
      aria-hidden='true'
    >
      {community.title.replace(/bitcoin|btc/gi, "").trim()[0] ?? "₿"}
    </div>
  );
}

export function Flag({ country, className }: { country: string; className?: string }) {
  const code = flagCode(country);
  return code ? <span className={cn(`fi fi-${code} rounded-[2px]`, className)} aria-hidden='true' /> : null;
}

interface CommunityCardProps {
  community: Community;
  className?: string;
  compact?: boolean;
  active?: boolean;
  onHover?: (id: string | null) => void;
}

/**
 * Community card (manual ch. 10): white, 1 px border, radius 16, shadow sm; cover image, country
 * chip, name in Inter Black, one line of detail. `compact` is the list row used beside maps.
 */
const CommunityCard: React.FC<CommunityCardProps> = ({ community, className, compact, active, onHover }) => {
  const hover = {
    onMouseEnter: () => onHover?.(community.id),
    onMouseLeave: () => onHover?.(null),
    onFocus: () => onHover?.(community.id),
  };

  if (compact) {
    return (
      <Link
        to={`/community/${community.id}`}
        {...hover}
        className={cn(
          "card card-hover group flex items-center gap-3 p-3 pr-4",
          active && "border-bitcoin shadow-lg",
          className
        )}
      >
        <CommunityAvatar community={community} className='h-11 w-11 shrink-0 text-lg ring-gray-100' />
        <div className='min-w-0 flex-1'>
          <div className='truncate font-extrabold text-foreground'>{community.title}</div>
          <div className='flex items-center gap-1.5 truncate text-sm text-muted-foreground'>
            <Flag country={community.country} className='shrink-0 text-xs' />
            <span className='truncate'>{community.city}</span>
          </div>
        </div>
        {community.cruzade && <span className='chip chip-orange shrink-0 px-2 text-[11px]'>Cruzada</span>}
        <ArrowUpRight className='h-4 w-4 shrink-0 text-muted-foreground transition duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground' />
      </Link>
    );
  }

  return (
    <Link to={`/community/${community.id}`} {...hover} className={cn("card card-hover group flex h-full flex-col overflow-hidden", className)}>
      <div className='relative aspect-[16/9] overflow-hidden bg-ink-950'>
        {community.backgroundImage ? (
          <img
            src={community.backgroundImage}
            alt=''
            loading='lazy'
            decoding='async'
            className='h-full w-full object-cover transition duration-700 ease-brand group-hover:scale-105'
          />
        ) : (
          <div className='h-full w-full' style={{ background: fallbackGradient(community.id) }} />
        )}
        <span className='chip absolute left-3 top-3 bg-white/90 text-ink-800 backdrop-blur-sm'>
          <Flag country={community.country} />
          {community.country}
        </span>
        {community.cruzade && <span className='chip chip-orange absolute right-3 top-3 bg-bitcoin text-ink-800'>Cruzada</span>}
      </div>
      <div className='relative flex flex-1 flex-col px-5 pb-5'>
        <CommunityAvatar community={community} className='-mt-7 h-14 w-14 text-2xl shadow-sm' />
        <h3 className='mt-3 text-lg font-black leading-tight tracking-tight text-foreground'>{community.title}</h3>
        <p className='mt-1 truncate text-sm text-muted-foreground'>{community.city}</p>
      </div>
    </Link>
  );
};

export default CommunityCard;
