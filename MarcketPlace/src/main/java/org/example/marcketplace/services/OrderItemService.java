package org.example.marcketplace.services;

import lombok.RequiredArgsConstructor;
import org.example.marcketplace.entities.OrderItem;
import org.example.marcketplace.repositories.OrderItemRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderItemService {

    private final OrderItemRepository orderItemRepository;

    public OrderItem create(OrderItem item) {
        return orderItemRepository.save(item);
    }

    public List<OrderItem> getByOrder(Long orderId) {
        return orderItemRepository.findByOrderId(orderId);
    }

    public void delete(Long id) {
        orderItemRepository.deleteById(id);
    }
}