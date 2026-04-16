package com.esprit.microservice.eventservice;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.esprit.microservice.eventservice.EventRepository;
import com.esprit.microservice.eventservice.Event;
import java.util.List;

@Service

public class EventServiceImp {
    @Autowired
    private EventRepository eventRepository;
   public Event addUpdateEvent(Event event){
        return eventRepository.save(event);

    }
    public Event updateEvent(Event event) {
        if (event.getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event id is required for update");
        }

        Event existing = eventRepository.findById(event.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with id: " + event.getId()));

        existing.setName(event.getName());
        existing.setDescription(event.getDescription());
        existing.setType(event.getType());
        existing.setDateDebut(event.getDateDebut());
        existing.setDateFin(event.getDateFin());
        existing.setLieu(event.getLieu());
        existing.setCapaciteMax(event.getCapaciteMax());
        existing.setPrix(event.getPrix());

        return eventRepository.save(existing);
    }
    public   void deleteEvent(long id){
        if (!eventRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with id: " + id);
        }
        eventRepository.deleteById(id);
    }
    public    List<Event> getAllEvent(){
        return eventRepository.findAll();


    }
    public   Event getEvent(long id){
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with id: " + id));

    }
}
