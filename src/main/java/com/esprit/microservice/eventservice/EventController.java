package com.esprit.microservice.eventservice;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.esprit.microservice.eventservice.Event;
import com.esprit.microservice.eventservice.EventServiceImp;

import java.util.List;

@RestController
@RequestMapping("/events")

public class EventController {
    @Autowired
    private EventServiceImp eventServiceImp;
    @PostMapping("/addEvent")
    public Event addEvent(@RequestBody Event event) {
        return eventServiceImp.addUpdateEvent(event);
    }
    @PutMapping("/updateEvent")  // ou @PostMapping
    public Event updateEvent(@RequestBody Event event) {
        return eventServiceImp.addUpdateEvent(event);
    }
    @DeleteMapping("/deleteEvent/{id}")
    public void deleteEvent(@PathVariable long id) {
        eventServiceImp.deleteEvent(id);
    }
    @GetMapping("/findAllEvent")
    public  List<Event> findAllEvent() {
        return eventServiceImp.getAllEvent();
    }
    @GetMapping("/findEvent/{id}")
    public  Event findEvent(@PathVariable long id) {
        return eventServiceImp.getEvent(id);
    }


}
