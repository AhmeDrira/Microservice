package org.example.marcketplace.services;

import lombok.RequiredArgsConstructor;
import org.example.marcketplace.entities.Orders;
import org.example.marcketplace.repositories.OrdersRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrdersService {

    private final OrdersRepository ordersRepository;

    public Orders create(Orders order) {
        return ordersRepository.save(order);
    }

    public List<Orders> getAll() {
        return ordersRepository.findAll();
    }

    public Orders getById(Long id) {
        return ordersRepository.findById(id).orElseThrow();
    }

    public void delete(Long id) {
        ordersRepository.deleteById(id);
    }
}