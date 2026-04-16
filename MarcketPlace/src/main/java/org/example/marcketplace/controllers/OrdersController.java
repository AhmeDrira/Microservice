package org.example.marcketplace.controllers;

import lombok.RequiredArgsConstructor;
import org.example.marcketplace.entities.Orders;
import org.example.marcketplace.services.OrdersService;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrdersController {

    private final OrdersService ordersService;

    @PostMapping
    public Orders create(@RequestBody Orders order) {
        return ordersService.create(order);
    }

    @GetMapping
    public List<Orders> getAll() {
        List<Orders> orders = ordersService.getAll();
        // ✅ JAMAIS NULL : retourne une liste vide si null
        return orders != null ? orders : new ArrayList<>();
    }

    @GetMapping("/{id}")
    public Orders getById(@PathVariable Long id) {
        return ordersService.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        ordersService.delete(id);
    }

    @GetMapping("/user/{userId}")
    public List<Orders> getByUserId(@PathVariable String userId) {
        List<Orders> orders = ordersService.getByUserId(userId);
        // ✅ JAMAIS NULL : retourne une liste vide si null
        return orders != null ? orders : new ArrayList<>();
    }
}