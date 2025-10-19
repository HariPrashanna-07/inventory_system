package com.example.inventory.repository;

import com.example.inventory.model.Item;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    // This is the new method that will search for items
    // where the name or description contains the search term (ignoring case).
    List<Item> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description, Sort sort);
}

