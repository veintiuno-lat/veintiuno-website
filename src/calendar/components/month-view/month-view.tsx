import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCalendar, type IEvent } from '../../contexts/calendar-context';
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const navBtn =
  'flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition hover:border-bitcoin hover:text-orange-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bitcoin';

const MonthView: React.FC = () => {
  const { selectedDate, events, setSelectedDate } = useCalendar();
  const [hoveredEvent, setHoveredEvent] = useState<IEvent | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [showCard, setShowCard] = useState(false);

  const goToPreviousMonth = () => {
    setSelectedDate(subMonths(selectedDate, 1));
  };

  const goToNextMonth = () => {
    setSelectedDate(addMonths(selectedDate, 1));
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const isCurrentMonth = isSameMonth(selectedDate, new Date());

  // Get events for the current month
  const getEventsForCurrentMonth = () => {
    return events.filter(event => {
      try {
        const eventDate = new Date(event.startDate);
        return isSameMonth(eventDate, selectedDate);
      } catch {
        return false;
      }
    });
  };

  const currentMonthEvents = getEventsForCurrentMonth();

  const handleEventHover = (event: IEvent, mouseEvent: React.MouseEvent) => {
    setHoveredEvent(event);
    setHoverPosition({ x: mouseEvent.clientX, y: mouseEvent.clientY });
    setTimeout(() => setShowCard(true), 300); // Small delay to prevent flickering
  };

  const handleEventLeave = () => {
    setHoveredEvent(null);
    setShowCard(false);
  };

  const getEventsForDay = (day: Date) => {
    return events.filter(event => {
      try {
        const eventDate = new Date(event.startDate);
        return isSameDay(eventDate, day);
      } catch (error) {
        console.error('Error parsing event date:', error);
        return false;
      }
    });
  };

  // Floating card component
  const FloatingEventCard = () => {
    if (!hoveredEvent || !showCard) return null;

    const ev = hoveredEvent;

    return (
      <div
        className="pointer-events-none fixed z-50 transition-opacity duration-200"
        style={{
          left: Math.min(hoverPosition.x + 10, window.innerWidth - 340), // Prevent overflow
          top: Math.max(hoverPosition.y - 10, 10), // Prevent overflow at top
          transform: 'translateY(-100%)'
        }}
      >
        <div className="w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          {ev.image && (
            <div className="relative h-40">
              <img src={ev.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
            </div>
          )}
          <div className="p-4">
            <h3 className="mb-2 font-bold leading-tight text-ink-800">{ev.title}</h3>
            {ev.location && (
              <div className="mb-1 flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 shrink-0 text-orange-text" />
                <span className="truncate">{ev.location}</span>
              </div>
            )}
            {ev.timeLabel && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="h-4 w-4 text-orange-text" />
                <span>{ev.timeLabel}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  try {
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    return (
      <>
        <FloatingEventCard />
        <div className="card overflow-hidden">
          {/* Calendar Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 p-4 md:p-6">
            <div className="flex items-center gap-3">
              <button type="button" onClick={goToPreviousMonth} className={navBtn} aria-label="Mes anterior">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="min-w-[9rem] text-center md:min-w-[14rem]">
                <h2 className="display text-2xl text-ink-800 md:text-4xl">
                  {format(selectedDate, 'MMMM yyyy', { locale: es })}
                </h2>
                <span className="mt-1 inline-block text-xs uppercase tracking-[0.18em] text-gray-600">
                  {currentMonthEvents.length} evento{currentMonthEvents.length !== 1 ? 's' : ''}
                </span>
              </div>
              <button type="button" onClick={goToNextMonth} className={navBtn} aria-label="Mes siguiente">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={goToToday}
              aria-pressed={isCurrentMonth}
              className={cn("chip", isCurrentMonth && "chip-active")}
            >
              Hoy
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-px border-b border-gray-200">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500 md:py-3">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px bg-gray-200">
            {calendarDays.map((day) => {
              const dayEvents = getEventsForDay(day);
              const isCurrentMonth = isSameMonth(day, selectedDate);
              const isToday = isSameDay(day, new Date());

              return (
                <div
                  key={day.toString()}
                  className={cn(
                    "min-h-[72px] bg-white p-1 md:min-h-[120px] md:p-2",
                    isCurrentMonth ? "text-ink-800" : "text-gray-600",
                    dayEvents.length > 0 && "bg-gray-50"
                  )}
                >
                  <div
                    className={cn(
                      "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium md:h-7 md:w-7 md:text-sm",
                      isToday && "bg-bitcoin font-bold text-ink-950"
                    )}
                  >
                    {format(day, 'd')}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <a
                        key={event.id}
                        href={event.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={event.title}
                        title={event.title}
                        className="block rounded-lg transition hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bitcoin md:bg-bitcoin md:px-2 md:py-1 md:text-xs md:font-semibold md:text-ink-950"
                        onMouseEnter={(e) => handleEventHover(event, e)}
                        onMouseLeave={handleEventLeave}
                      >
                        <span className="mx-auto block h-2 w-2 rounded-full bg-bitcoin md:hidden" />
                        <span className="hidden truncate md:block">{event.title}</span>
                      </a>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] text-gray-500 md:text-xs">+{dayEvents.length - 2} más</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  } catch (error) {
    console.error('Error rendering calendar:', error);
    return (
      <div className="surface p-8 text-center">
        <h3 className="mb-2 text-lg font-bold text-ink-800">Error al cargar el calendario</h3>
        <p className="text-gray-600">Hubo un error al mostrar el calendario. Probá de nuevo.</p>
      </div>
    );
  }
};

export default MonthView;
