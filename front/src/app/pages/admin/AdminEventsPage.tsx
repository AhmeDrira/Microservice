import { useState, useEffect, useCallback } from 'react';
import { Calendar, MapPin, Users, DollarSign, Plus, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { eventService, Event, EventDTO } from '../../../services/eventService';

interface EventFormData {
  name: string;
  description: string;
  type: string;
  dateDebut: string;
  dateFin: string;
  lieu: string;
  capaciteMax: number;
  prix: number;
}

const emptyFormData: EventFormData = {
  name: '',
  description: '',
  type: '',
  dateDebut: '',
  dateFin: '',
  lieu: '',
  capaciteMax: 0,
  prix: 0,
};

const defaultImages: Record<string, string> = {
  Workshop: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800',
  Masterclass: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
  Seminar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800',
  Conference: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [viewEvent, setViewEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState<EventFormData>(emptyFormData);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await eventService.getAll();
      setEvents(data);
    } catch (error) {
      toast.error('Failed to load events');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setFormData(emptyFormData);
    setIsDialogOpen(true);
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setFormData({
      name: event.name,
      description: event.description,
      type: event.type,
      dateDebut: event.dateDebut ? event.dateDebut.split('T')[0] : '',
      dateFin: event.dateFin ? event.dateFin.split('T')[0] : '',
      lieu: event.lieu,
      capaciteMax: event.capaciteMax,
      prix: event.prix,
    });
    setIsDialogOpen(true);
  };

  const handleDeleteEvent = (event: Event) => {
    setSelectedEvent(event);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedEvent?.id) return;
    try {
      await eventService.delete(selectedEvent.id);
      toast.success('Event deleted successfully');
      await fetchEvents();
    } catch (error) {
      toast.error('Failed to delete event');
      console.error(error);
    } finally {
      setDeleteDialogOpen(false);
      setSelectedEvent(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const eventPayload: EventDTO = {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      dateDebut: formData.dateDebut,
      dateFin: formData.dateFin,
      lieu: formData.lieu,
      capaciteMax: formData.capaciteMax,
      prix: formData.prix,
    };

    try {
      if (selectedEvent?.id) {
        await eventService.update({ ...eventPayload, id: selectedEvent.id });
        toast.success('Event updated successfully');
      } else {
        await eventService.create(eventPayload);
        toast.success('Event created successfully');
      }
      await fetchEvents();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(selectedEvent ? 'Failed to update event' : 'Failed to create event');
      console.error(error);
    }
  };

  const getEventImage = (event: Event) => {
    return event.image || defaultImages[event.type] || defaultImages['Conference'];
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
          <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>
          <p className="text-gray-600 mt-2">Manage all events on the platform</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddEvent} className="bg-[#4F46E5] hover:bg-[#4338CA]">
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{selectedEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle>
                <DialogDescription>
                  {selectedEvent ? 'Update the event details below' : 'Fill in the details to create a new event'}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Event Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Input
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    placeholder="Workshop, Masterclass, Seminar, Conference..."
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="dateDebut">Start Date</Label>
                    <Input
                      id="dateDebut"
                      type="date"
                      value={formData.dateDebut}
                      onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="dateFin">End Date</Label>
                    <Input
                      id="dateFin"
                      type="date"
                      value={formData.dateFin}
                      onChange={(e) => setFormData({ ...formData, dateFin: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lieu">Location</Label>
                  <Input
                    id="lieu"
                    value={formData.lieu}
                    onChange={(e) => setFormData({ ...formData, lieu: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="capaciteMax">Max Capacity</Label>
                    <Input
                      id="capaciteMax"
                      type="number"
                      value={formData.capaciteMax}
                      onChange={(e) => setFormData({ ...formData, capaciteMax: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="prix">Price ($)</Label>
                    <Input
                      id="prix"
                      type="number"
                      step="0.01"
                      value={formData.prix}
                      onChange={(e) => setFormData({ ...formData, prix: parseFloat(e.target.value) || 0 })}
                      required
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#4F46E5] hover:bg-[#4338CA]">
                  {selectedEvent ? 'Update Event' : 'Create Event'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative h-48">
                <img
                  src={getEventImage(event)}
                  alt={event.name}
                  className="w-full h-full object-cover"
                />
                <Badge className="absolute top-4 right-4 bg-[#06B6D4] text-white">
                  {event.type}
                </Badge>
              </div>
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{event.name}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                </div>

                <div className="space-y-2 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#4F46E5]" />
                    <span>{event.dateDebut ? new Date(event.dateDebut).toLocaleDateString() : 'TBD'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#4F46E5]" />
                    <span>{event.lieu}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#4F46E5]" />
                    <span>{event.enrolled || 0} / {event.capaciteMax} enrolled</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#4F46E5]" />
                    <span>{event.prix === 0 ? 'Free' : `$${event.prix}`}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setViewEvent(event)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEditEvent(event)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteEvent(event)}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={viewEvent !== null} onOpenChange={() => setViewEvent(null)}>
        <DialogContent className="sm:max-w-[600px]">
          {viewEvent && (
            <>
              <DialogHeader>
                <DialogTitle>{viewEvent.name}</DialogTitle>
                <DialogDescription>{viewEvent.type}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="aspect-video w-full overflow-hidden rounded-lg">
                  <img
                    src={getEventImage(viewEvent)}
                    alt={viewEvent.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-gray-600">{viewEvent.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#4F46E5]" />
                        <span>{viewEvent.dateDebut ? new Date(viewEvent.dateDebut).toLocaleDateString() : 'TBD'} - {viewEvent.dateFin ? new Date(viewEvent.dateFin).toLocaleDateString() : 'TBD'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#4F46E5]" />
                        <span>{viewEvent.lieu}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#4F46E5]" />
                        <span>{viewEvent.enrolled || 0} / {viewEvent.capaciteMax}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Pricing</h4>
                    <div className="text-2xl font-bold text-[#4F46E5]">
                      {viewEvent.prix === 0 ? 'Free' : `$${viewEvent.prix}`}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the event "{selectedEvent?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}