package com.esprit.microservice.eventservice;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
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
    public   void deleteEvent(long id){
        eventRepository.deleteById(id);
    }
    public    List<Event> getAllEvent(){
        return eventRepository.findAll();


    }
    public   Event getEvent(long id){
        return eventRepository.findById(id).get();

    }
}
