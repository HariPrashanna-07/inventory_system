package com.example.inventory.service;

import com.example.inventory.model.Item;
import com.example.inventory.repository.ItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ItemService {

    @Autowired
    private ItemRepository itemRepository;

    // The getAllItems method now accepts search and sort parameters.
    public List<Item> getAllItems(String searchTerm, String sortBy, String sortDir) {
        // Create a Sort object based on the direction (ascending/descending)
        Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);

        if (searchTerm != null && !searchTerm.isEmpty()) {
            // If there's a search term, use our new repository method
            return itemRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(searchTerm, searchTerm, sort);
        } else {
            // Otherwise, return all items, but with the requested sorting
            return itemRepository.findAll(sort);
        }
    }

    public Item getItemById(Long id) {
        return itemRepository.findById(id).orElseThrow(() -> new RuntimeException("Item not found with id: " + id));
    }

    public Item createItem(Item item) {
        return itemRepository.save(item);
    }

    public Item updateItem(Long id, Item itemDetails) {
        Item item = getItemById(id);
        item.setName(itemDetails.getName());
        item.setDescription(itemDetails.getDescription());
        item.setQuantity(itemDetails.getQuantity());
        item.setPrice(itemDetails.getPrice());
        return itemRepository.save(item);
    }

    public void deleteItem(Long id) {
        itemRepository.deleteById(id);
    }
}
