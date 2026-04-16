import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import { Calendar as CalendarIcon, MapPin, Clock, Loader2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { registrationService, Registration } from '../../services/registrationService';
import { eventService, Event } from '../../services/eventService';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export function MyEventsPage() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<Map<string, Event>>(new Map());
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchRegistrations = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data = await registrationService.getStudentRegistrations(user.id);
      setRegistrations(data);
    } catch (error) {
      toast.error('Failed to load your events');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const fetchEventDetails = useCallback(async (eventId: string) => {
    try {
      const event = await eventService.getById(eventId);
      if (event) {
        setEvents(prev => new Map(prev).set(eventId, event));
      }
    } catch (error) {
      console.error('Failed to fetch event details:', error);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  useEffect(() => {
    registrations.forEach(reg => {
      if (reg.eventId && !events.has(reg.eventId)) {
        fetchEventDetails(reg.eventId);
      }
    });
  }, [registrations, fetchEventDetails, events]);

  const handleCancelRegistration = async (registrationId: string) => {
    try {
      setCancellingId(registrationId);
      await registrationService.cancel(registrationId);
      toast.success('Registration cancelled successfully');
      await fetchRegistrations();
    } catch (error) {
      toast.error('Failed to cancel registration');
      console.error(error);
    } finally {
      setCancellingId(null);
    }
  };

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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Events</h1>
        <p className="text-gray-600 mt-1">
          Events you have registered for
        </p>
      </div>

      {registrations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
          <CalendarIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Events Yet</h3>
          <p className="text-gray-600 mb-6">You haven't registered for any events yet.</p>
          <Link to="/events">
            <Button className="bg-[#4F46E5] hover:bg-[#4338CA]">
              Browse Events
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {registrations.map((registration, index) => {
            const event = events.get(registration.eventId);
            const dateDebut = event?.dateDebut ? new Date(event.dateDebut) : new Date();
            const dateFin = event?.dateFin ? new Date(event.dateFin) : new Date();

            return (
              <motion.div
                key={registration.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48">
                    <img
                      src={event?.image || getDefaultImage(event?.type || '')}
                      alt={event?.name || 'Event'}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-medium">
                        Registered
                      </span>
                    </div>
                    {event?.type && (
                      <div className="absolute top-4 right-4">
                        <span className="px-3 py-1 bg-[#06B6D4] text-white rounded-full text-xs font-medium">
                          {event.type}
                        </span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {event?.name || registration.eventName || 'Loading...'}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {event?.description || 'Loading event details...'}
                    </p>

                    <div className="space-y-2 mb-4 text-sm text-gray-600">
                      {event?.dateDebut && (
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="w-4 h-4" />
                          {format(dateDebut, 'MMM dd, yyyy')}
                        </div>
                      )}
                      {event?.dateDebut && event?.dateFin && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {format(dateDebut, 'h:mm a')} - {format(dateFin, 'h:mm a')}
                        </div>
                      )}
                      {event?.lieu && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {event.lieu}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                      <Link to={`/events/${registration.eventId}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          View Details
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelRegistration(registration.id)}
                        disabled={cancellingId === registration.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {cancellingId === registration.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}