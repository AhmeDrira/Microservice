import { useParams, Link } from 'react-router';
import { ArrowLeft, Calendar, Clock, MapPin, Users, DollarSign, Share2 } from 'lucide-react';
import { format } from 'date-fns';

const mockEvent = {
  id: 1,
  name: 'Web Development Workshop',
  description: 'Learn modern web development with React and Node.js in this comprehensive full-day workshop.',
  fullDescription: `Join us for an intensive hands-on workshop where you'll learn the fundamentals and advanced concepts of modern web development.

Topics Covered:
• React fundamentals and hooks
• Node.js and Express backend development
• RESTful API design
• Database integration with MongoDB
• Authentication and authorization
• Deployment best practices

What to Bring:
• Laptop with code editor installed
• Basic knowledge of JavaScript
• Enthusiasm to learn!

This workshop includes lunch, coffee breaks, and all learning materials.`,
  type: 'Workshop',
  dateDebut: new Date('2026-04-15T10:00:00'),
  dateFin: new Date('2026-04-15T16:00:00'),
  lieu: 'Online',
  capaciteMax: 50,
  enrolled: 32,
  prix: 29.99,
  image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop',
  organizer: {
    name: 'Tech Academy',
    avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop',
    description: 'Leading provider of technology education and workshops'
  }
};

export function EventDetailsPage() {
  const { id } = useParams();
  const spotsLeft = mockEvent.capaciteMax - mockEvent.enrolled;
  const fillPercentage = (mockEvent.enrolled / mockEvent.capaciteMax) * 100;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Events
      </Link>

      {/* Event Header */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
        <div className="relative h-80">
          <img
            src={mockEvent.image}
            alt={mockEvent.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <span className="px-3 py-1 bg-cyan-500 rounded-full text-sm font-medium mb-4 inline-block">
              {mockEvent.type}
            </span>
            <h1 className="text-4xl font-bold mb-2">{mockEvent.name}</h1>
            <p className="text-xl text-white/90">{mockEvent.description}</p>
          </div>
        </div>

        <div className="p-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Event Details */}
            <div className="md:col-span-2 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">About This Event</h2>
                <div className="text-gray-600 whitespace-pre-line">
                  {mockEvent.fullDescription}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Organizer</h2>
                <div className="flex items-start gap-4">
                  <img
                    src={mockEvent.organizer.avatar}
                    alt={mockEvent.organizer.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{mockEvent.organizer.name}</p>
                    <p className="text-sm text-gray-600">{mockEvent.organizer.description}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Registration Card */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Calendar className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{format(mockEvent.dateDebut, 'EEEE, MMMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <Clock className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">
                        {format(mockEvent.dateDebut, 'h:mm a')} - {format(mockEvent.dateFin, 'h:mm a')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <MapPin className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">{mockEvent.lieu}</p>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">
                      {mockEvent.enrolled} / {mockEvent.capaciteMax} registered
                    </span>
                    <span className={`font-medium ${spotsLeft < 10 ? 'text-red-600' : 'text-green-600'}`}>
                      {spotsLeft} spots left
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all"
                      style={{ width: `${fillPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {mockEvent.prix === 0 ? (
                    <div className="text-center py-2">
                      <span className="text-3xl font-bold text-green-600">Free</span>
                    </div>
                  ) : (
                    <div className="text-center py-2">
                      <span className="text-3xl font-bold text-indigo-600">${mockEvent.prix}</span>
                    </div>
                  )}
                  
                  <button className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium">
                    Register Now
                  </button>
                  <button className="w-full px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2">
                    <Share2 className="w-5 h-5" />
                    Share Event
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
