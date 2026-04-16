package org.example.marcketplace.services;

import lombok.RequiredArgsConstructor;
import org.example.marcketplace.feign.NotificationClient;
import org.example.marcketplace.entities.NotificationRequest;
import org.example.marcketplace.entities.Orders;
import org.example.marcketplace.repositories.OrdersRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrdersService {

    private final OrdersRepository ordersRepository;
    private final NotificationClient notificationClient;  // ✅ Injection du client OpenFeign

    /**
     * Crée une commande et envoie une notification de confirmation
     */
    public Orders create(Orders order) {
        // 1. Sauvegarder la commande dans la base de données
        Orders savedOrder = ordersRepository.save(order);

        // 2. Envoyer une notification de confirmation (sans bloquer si erreur)
        try {
            NotificationRequest notification = new NotificationRequest(
                    savedOrder.getUserId(),
                    "Order Confirmed",
                    "Your order #" + savedOrder.getId() + " has been placed successfully! Total: $" + savedOrder.getTotalPrice(),
                    "ORDER_CONFIRMATION"
            );
            notificationClient.sendNotification(notification);
            System.out.println("✅ Notification sent for order #" + savedOrder.getId());
        } catch (Exception e) {
            // Ne pas bloquer la création de commande si la notification échoue
            System.err.println("❌ Failed to send notification for order #" + savedOrder.getId() + ": " + e.getMessage());
        }

        return savedOrder;
    }

    /**
     * Récupère toutes les commandes
     */
    public List<Orders> getAll() {
        return ordersRepository.findAll();
    }

    /**
     * Récupère une commande par son ID
     */
    public Orders getById(Long id) {
        return ordersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + id));
    }

    /**
     * Récupère toutes les commandes d'un utilisateur
     */
    public List<Orders> getByUserId(String userId) {
        String trimmedUserId = userId.trim();  // ✅ Enlever les espaces
        return ordersRepository.findByUserId(trimmedUserId);
    }

    /**
     * Supprime une commande par son ID
     */
    public void delete(Long id) {
        if (!ordersRepository.existsById(id)) {
            throw new RuntimeException("Order not found with ID: " + id);
        }
        ordersRepository.deleteById(id);
    }

    /**
     * Met à jour le statut d'une commande
     */
    public Orders updateStatus(Long id, String status) {
        Orders order = getById(id);
        order.setStatus(status);
        return ordersRepository.save(order);
    }
}