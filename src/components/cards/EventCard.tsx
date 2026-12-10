import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { getCommunityById } from "@/data/communities";
import {
  eventDay,
  eventMonthShort,
  eventTime,
  eventWeekday,
  priceLabel,
  type CommunityEvent,
} from "@/services/communityEvents";
import { CommunityAvatar } from "./CommunityCard";
import { cn } from "@/lib/utils";

/** Image fallback: the organizing community's own background art. */
const imageFor = (e: CommunityEvent) => e.image ?? getCommunityById(e.communityId)?.backgroundImage;

function DateBlock({ e, className }: { e: CommunityEvent; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      <span className='font-display text-5xl leading-none text-foreground md:text-6xl'>
        {eventDay(e)}
      </span>
      <span className='mt-1 text-sm font-semibold uppercase tracking-[0.2em] text-orange-text'>{eventMonthShort(e)}</span>
      <span className='mt-0.5 text-xs capitalize text-muted-foreground'>{eventWeekday(e)}</span>
    </div>
  );
}

/** Wide agenda row (Meetups page). Opens the event's public page (registration lives there). */
export function EventRow({ event: e }: { event: CommunityEvent }) {
  const community = getCommunityById(e.communityId);
  const price = priceLabel(e.price);
  const img = imageFor(e);
  return (
    <a
      href={e.url}
      target='_blank'
      rel='noopener noreferrer'
      className='card card-hover group grid grid-cols-1 gap-5 p-3 md:grid-cols-[5rem_14rem_1fr_auto] md:items-center md:gap-6 md:p-4 lg:grid-cols-[6rem_18rem_1fr_auto] lg:gap-8'
    >
      <DateBlock e={e} className='hidden md:flex' />

      <div className='relative aspect-[16/9] overflow-hidden rounded-md bg-gray-100 md:aspect-[4/3]'>
        {img && (
          <img
            src={img}
            alt=''
            loading='lazy'
            decoding='async'
            className='h-full w-full object-cover transition duration-700 ease-brand group-hover:scale-105'
          />
        )}
        <div className='absolute left-3 top-3 flex flex-col items-center rounded-md bg-white px-3 py-2 shadow-sm md:hidden'>
          <span className='font-display text-3xl leading-none text-ink-800'>{eventDay(e)}</span>
          <span className='text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-text'>{eventMonthShort(e)}</span>
        </div>
      </div>

      <div className='min-w-0 px-2 pb-2 md:p-0'>
        <div className='flex flex-wrap items-center gap-2'>
          {community && (
            <span className='chip py-0.5 pl-0.5'>
              <CommunityAvatar community={community} className='h-5 w-5 text-[9px] ring-0' />
              {community.title}
            </span>
          )}
          {price && (
            <span className='chip chip-orange'>
              {price}
            </span>
          )}
        </div>
        <h3 className='mt-3 text-xl font-extrabold leading-tight text-foreground md:text-2xl'>
          {e.title}
        </h3>
        {e.excerpt && <p className='mt-2 line-clamp-2 text-sm text-muted-foreground'>{e.excerpt}</p>}
        <div className='mt-3 flex flex-col gap-1.5 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-5'>
          <span className='flex items-center gap-2'>
            <Clock className='h-4 w-4 shrink-0' />
            {eventTime(e)}
          </span>
          {e.location && (
            <span className='flex min-w-0 items-center gap-2'>
              <MapPin className='h-4 w-4 shrink-0' />
              <span className='truncate'>{e.location}</span>
            </span>
          )}
        </div>
      </div>

      <span className='btn btn-sm btn-secondary mx-2 mb-2 group-hover:border-bitcoin group-hover:text-orange-text md:m-0'>
        Inscribirme <ArrowUpRight className='h-4 w-4' />
      </span>
    </a>
  );
}

/** Compact card for grids (community / country pages). */
export function EventCard({ event: e }: { event: CommunityEvent }) {
  const price = priceLabel(e.price);
  const img = imageFor(e);
  return (
    <a
      href={e.url}
      target='_blank'
      rel='noopener noreferrer'
      className='card card-hover group block overflow-hidden'
    >
      <div className='relative h-44 overflow-hidden bg-gray-100'>
        {img && (
          <img src={img} alt='' loading='lazy' decoding='async' className='h-full w-full object-cover transition duration-700 ease-brand group-hover:scale-105' />
        )}
        <div className='absolute left-3 top-3 flex flex-col items-center rounded-md bg-white px-3 py-2 shadow-sm'>
          <span className='font-display text-3xl leading-none text-ink-800'>{eventDay(e)}</span>
          <span className='text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-text'>{eventMonthShort(e)}</span>
        </div>
        {price && (
          <span className='chip chip-orange absolute right-3 top-3 bg-white'>
            {price}
          </span>
        )}
      </div>
      <div className='p-5'>
        <div className='text-xs font-semibold uppercase tracking-widest text-orange-text'>
          <span className='capitalize'>{eventWeekday(e)}</span> · {eventTime(e)}
        </div>
        <h3 className='mt-2 font-extrabold text-foreground'>{e.title}</h3>
        <span className='link mt-3 inline-flex items-center gap-1 text-sm'>
          Ver e inscribirme <ArrowUpRight className='h-4 w-4' />
        </span>
      </div>
    </a>
  );
}
