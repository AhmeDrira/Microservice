package org.example.marcketplace.controllers;

import lombok.RequiredArgsConstructor;
import org.example.marcketplace.entities.OrderItem;
import org.example.marcketplace.services.OrderItemService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/order-items")
@RequiredArgsConstructor
public class OrderItemController {

    private final OrderItemService orderItemService;

    @PostMapping
    public OrderItem create(@RequestBody OrderItem item) {
        return orderItemService.create(item);
    }

    @GetMapping("/order/{orderId}")
    public List<OrderItem> getByOrder(@PathVariable Long orderId) {
        return orderItemService.getByOrder(orderId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        orderItemService.delete(id);
    }
}
