import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import {
  Plus,
  Edit,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Search,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

const API_BASE_URL = "http://localhost:8080/api/inventory";

// ---------------- Modal Component ----------------
const Modal = ({ children, onClose }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
    <div className="bg-white/90 rounded-3xl shadow-2xl w-full max-w-md transform transition-all duration-300 animate-fade-in-up">
      <div className="p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X size={24} />
        </button>
        {children}
      </div>
    </div>
  </div>
);

// ---------------- Input Field ----------------
const InputField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
}) => (
  <div>
    <label className="block text-sm font-semibold text-gray-800 mb-1">
      {label}
    </label>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white/70 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
    />
  </div>
);

// ---------------- Sortable Table Header ----------------
const SortableHeader = ({ children, sortKey, sortConfig, onSort }) => {
  const isSorted = sortConfig.key === sortKey;
  const direction = isSorted ? sortConfig.direction : "none";

  return (
    <th
      className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-white/30 transition"
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center space-x-2">
        <span>{children}</span>
        {isSorted &&
          (direction === "asc" ? (
            <ArrowUp size={14} />
          ) : (
            <ArrowDown size={14} />
          ))}
      </div>
    </th>
  );
};

// ---------------- Main App Component ----------------
function App() {
  const [items, setItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState({
    id: null,
    name: "",
    description: "",
    quantity: "",
    price: "",
  });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "asc" });

  // ---------------- Debounce Search ----------------
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // ---------------- Fetch Items ----------------
  const fetchItems = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {
        search: debouncedSearchTerm,
        sortBy: sortConfig.key,
        sortDir: sortConfig.direction,
      };
      const response = await axios.get(API_BASE_URL, { params });
      setItems(response.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch items:", err);
      setError("Could not connect to server. Please ensure backend is running.");
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearchTerm, sortConfig]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // ---------------- Date Formatter ----------------
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Intl.DateTimeFormat("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(dateString));
  };

  // ---------------- Handlers ----------------
  const handleOpenModal = (item = null) => {
    setCurrentItem(
      item || { id: null, name: "", description: "", quantity: "", price: "" }
    );
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleInputChange = (e) =>
    setCurrentItem({ ...currentItem, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentItem.id) {
        await axios.put(`${API_BASE_URL}/${currentItem.id}`, currentItem);
        toast.success("Item updated successfully!");
      } else {
        await axios.post(API_BASE_URL, currentItem);
        toast.success("Item added successfully!");
      }
      fetchItems();
      handleCloseModal();
    } catch (err) {
      console.error("Failed to save item:", err);
      toast.error("Error saving item!");
    }
  };

  const handleDelete = async (id) => {
    toast(
      (t) => (
        <div className="flex flex-col items-center gap-4">
          <p className="font-semibold">Are you sure you want to delete this?</p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                performDelete(id);
              }}
              className="px-4 py-1 bg-red-500 text-white rounded-md hover:bg-red-600"
            >
              Delete
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-4 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      { duration: 6000 }
    );
  };

  const performDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      fetchItems();
      toast("Item deleted", { icon: "🗑️" });
    } catch (err) {
      console.error("Failed to delete item:", err);
      toast.error("Error deleting item!");
    }
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // ---------------- Table Headers ----------------
  const tableHeaders = useMemo(
    () => [
      { key: "name", label: "Name" },
      { key: "description", label: "Description" },
      { key: "quantity", label: "Quantity" },
      { key: "price", label: "Price" },
      { key: "createdAt", label: "Created At" },
      { key: "updatedAt", label: "Last Updated" },
    ],
    []
  );

  // ---------------- Render ----------------
  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
      <Toaster position="top-right" />
      <div className="container mx-auto p-6 sm:p-10">
        <div className="backdrop-blur-xl bg-black/20 border border-white/20 rounded-3xl shadow-2xl p-8">
          <header className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
            <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3 drop-shadow-md">
              <CheckCircle2 size={36} />
              Inventory System
            </h1>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center justify-center px-5 py-2.5 bg-white/20 text-white font-semibold rounded-xl shadow-md hover:bg-white/30 transition-transform transform hover:scale-105"
            >
              <Plus size={20} className="mr-2" />
              Add Item
            </button>
          </header>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Search size={20} className="text-white/60" />
              </span>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or description..."
                className="w-full pl-10 pr-4 py-3 bg-white/10 text-white placeholder-white/60 rounded-xl border border-white/20 focus:ring-2 focus:ring-white/50 focus:outline-none transition"
              />
            </div>
          </div>

          {/* Table */}
          <main>
            {isLoading && <div className="text-center py-10">Loading...</div>}

            {!isLoading && error && (
              <div className="bg-red-500/50 border border-red-700 p-4 mt-4 rounded-lg flex items-center gap-3">
                <AlertCircle /> {error}
              </div>
            )}

            {!isLoading && !error && items.length > 0 && (
              <div className="overflow-x-auto bg-black/20 rounded-3xl shadow-lg border border-white/20">
                <table className="min-w-full">
                  <thead className="bg-white/10">
                    <tr>
                      {tableHeaders.map((header) => (
                        <SortableHeader
                          key={header.key}
                          sortKey={header.key}
                          sortConfig={sortConfig}
                          onSort={handleSort}
                        >
                          {header.label}
                        </SortableHeader>
                      ))}
                      <th className="px-6 py-4 text-right text-xs font-semibold text-white uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/20">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-white/10 transition">
                        <td className="px-6 py-4 font-semibold">{item.name}</td>
                        <td className="px-6 py-4 text-white/80">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 text-white/80">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-white/80">
                          ${parseFloat(item.price).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {formatDate(item.updatedAt)}
                        </td>
                        <td className="px-6 py-4 text-right flex items-center justify-end space-x-4">
                          <button
                            onClick={() => handleOpenModal(item)}
                            className="text-indigo-300 hover:text-white transition"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-red-400 hover:text-red-300 transition"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && !error && items.length === 0 && (
              <div className="text-center py-20 px-6 bg-black/20 rounded-2xl shadow-lg">
                <h3 className="text-2xl font-semibold">No Items Found</h3>
                <p className="mt-2 text-white/80">
                  {debouncedSearchTerm
                    ? "Try a different search term or clear the search."
                    : "Click below to add your first item."}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <Modal onClose={handleCloseModal}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {currentItem.id ? "Edit Item" : "Add New Item"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputField
              label="Name"
              name="name"
              value={currentItem.name}
              onChange={handleInputChange}
              placeholder="e.g., Gaming Mouse"
            />
            <InputField
              label="Description"
              name="description"
              value={currentItem.description}
              onChange={handleInputChange}
              placeholder="e.g., Wireless, RGB, 16000 DPI"
            />
            <InputField
              label="Quantity"
              name="quantity"
              value={currentItem.quantity}
              onChange={handleInputChange}
              placeholder="e.g., 50"
              type="number"
            />
            <InputField
              label="Price"
              name="price"
              value={currentItem.price}
              onChange={handleInputChange}
              placeholder="e.g., 49.99"
              type="number"
            />
            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-sm hover:bg-indigo-700 transition"
              >
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default App;
