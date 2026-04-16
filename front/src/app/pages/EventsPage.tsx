import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import { Calendar as CalendarIcon, MapPin, Clock, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek, isPast } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { eventService, Event } from '../../services/eventService';
import { registrationService, Registration } from '../../services/registrationService';
import { toast } from 'sonner';
import keycloak from '../../keycloak';

export function EventsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringEventId, setRegisteringEventId] = useState<string | null>(null);
  const [studentRegistrations, setStudentRegistrations] = useState<Registration[]>([]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await eventService.getAll();
      console.log('[EventsPage] Events data received:', data);
      console.log('[EventsPage] Number of events:', data.length);
      if (data.length > 0) {
        console.log('[EventsPage] First event:', data[0]);
        console.log('[EventsPage] First event keys:', Object.keys(data[0]));
      }
      setEvents(data);
    } catch (error) {
      toast.error('Failed to load events');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStudentRegistrations = useCallback(async () => {
    if (!user?.id) return;
    try {
      const registrations = await registrationService.getStudentRegistrations(user.id);
      setStudentRegistrations(registrations);
    } catch (error) {
      console.error('Failed to fetch registrations:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchEvents();
    fetchStudentRegistrations();
  }, [fetchEvents, fetchStudentRegistrations]);

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const isRegistered = (eventId: string) => {
    return studentRegistrations.some(reg => reg.eventId === eventId);
  };

  const handleRegister = async (eventId: string) => {
    if (!user?.id || !keycloak.token) {
      toast.error('Please sign in to register');
      return;
    }

    try {
      setRegisteringEventId(eventId);
      await registrationService.register(eventId, user.id);
      toast.success('Successfully registered!');
      await fetchStudentRegistrations();
    } catch (error) {
      toast.error('Failed to register');
      console.error(error);
    } finally {
      setRegisteringEventId(null);
    }
  };

  const upcomingEvents = events.filter(event => {
    if (!event.dateDebut) return true;
    const eventDate = new Date(event.dateDebut);
    return !isPast(eventDate);
  });

  console.log('[EventsPage] Upcoming events after filter:', upcomingEvents.length);
  console.log('[EventsPage] Is loading:', loading);
  console.log('[EventsPage] Events state:', events);

  const getDefaultImage = (type: string) => {
    const images: Record<string, string> = {
      Workshop: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=250&fit=crop',
      Masterclass: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=250&fit=crop',
      Seminar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=250&fit=crop',
      Conference: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop',
    };
    return images[type] || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600 mt-1">
            {user?.role === 'admin'
              ? 'Manage all events on the platform'
              : 'Discover and join upcoming events'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white rounded-xl shadow-sm border border-gray-200 p-1">
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'list' ? 'bg-[#4F46E5] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'calendar' ? 'bg-[#4F46E5] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Calendar
            </button>
          </div>
        </div>
      </div>

      {view === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {upcomingEvents.map((event, index) => {
            const spotsLeft = (event.capaciteMax || 0) - (event.enrolled || 0);
            const fillPercentage = event.capaciteMax ? ((event.enrolled || 0) / event.capaciteMax) * 100 : 0;
            const registered = isRegistered(event.id);
            const isRegistering = registeringEventId === event.id;
            const dateDebut = event.dateDebut ? new Date(event.dateDebut) : new Date();
            const dateFin = event.dateFin ? new Date(event.dateFin) : new Date();

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="block bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all group">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={event.image || getDefaultImage(event.type)}
                      alt={event.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-[#06B6D4] text-white rounded-full text-xs font-medium">
                        {event.type}
                      </span>
                    </div>
                    {registered && (
                      <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-medium">
                          Registered
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-[#4F46E5] transition-colors">
                      {event.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{event.description}</p>

                    <div className="space-y-2 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4" />
                        {format(dateDebut, 'MMM dd, yyyy')}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {format(dateDebut, 'h:mm a')} - {format(dateFin, 'h:mm a')}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {event.lieu}
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">
                          {event.enrolled || 0} / {event.capaciteMax} enrolled
                        </span>
                        <span className={`font-medium ${spotsLeft < 10 ? 'text-red-600' : 'text-green-600'}`}>
                          {spotsLeft} spots left
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] transition-all"
                          style={{ width: `${fillPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      {event.prix === 0 ? (
                        <span className="text-2xl font-bold text-green-600">Free</span>
                      ) : (
                        <span className="text-2xl font-bold text-[#4F46E5]">${event.prix}</span>
                      )}
                      {user?.role === 'student' && (
                        <button
                          onClick={() => handleRegister(event.id)}
                          disabled={registered || isRegistering || spotsLeft <= 0}
                          className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                            registered
                              ? 'bg-green-100 text-green-700 cursor-default'
                              : spotsLeft <= 0
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-[#4F46E5] text-white hover:bg-[#4338CA]'
                          }`}
                        >
                          {isRegistering ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : registered ? (
                            'Registered'
                          ) : spotsLeft <= 0 ? (
                            'Full'
                          ) : (
                            'Register'
                          )}
                        </button>
                      )}
                      {user?.role === 'admin' && (
                        <Link
                          to={`/events/${event.id}`}
                          className="px-4 py-2 bg-[#4F46E5] text-white rounded-lg hover:bg-[#4338CA] transition-colors text-sm font-medium"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-4 py-2 text-sm font-medium text-[#4F46E5] hover:bg-[#EEF2FF] rounded-lg transition-colors"
              >
                Today
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
                {day}
              </div>
            ))}
            {calendarDays.map((day, index) => {
              const dayEvents = upcomingEvents.filter(
                (event) => event.dateDebut && format(new Date(event.dateDebut), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
              );

              return (
                <div
                  key={index}
                  className={`min-h-24 p-2 rounded-lg border ${
                    !isSameMonth(day, currentDate)
                      ? 'bg-gray-50 border-gray-100'
                      : isToday(day)
                      ? 'bg-[#EEF2FF] border-[#4F46E5]'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    isToday(day) ? 'text-[#4F46E5]' : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((event) => (
                      <Link
                        key={event.id}
                        to={`/events/${event.id}`}
                        className="block text-xs bg-[#4F46E5] text-white px-2 py-1 rounded truncate hover:bg-[#4338CA] transition-colors"
                      >
                        {event.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}