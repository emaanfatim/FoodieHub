import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Star,
  Clock,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Plus
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { toast } from 'react-hot-toast';
import ItemModal from '../components/ItemModal';
import StarRating from '../components/StarRating';

const RestaurantDetails = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/restaurants/${id}`
        );
        setRestaurant(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [id]);

  const handleAddToCart = (item) => {
    const stock = item.stock ?? 100;

    if (stock === 0) {
      toast.error('This item is out of stock');
      return;
    }

    addToCart(item);
    toast.success(`${item.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="text-center py-20 text-gray-500">
        Restaurant not found
      </div>
    );
  }

  const categories = [
    'All',
    ...new Set(restaurant.menu.map((item) => item.category))
  ];

  const filteredMenu =
    activeCategory === 'All'
      ? restaurant.menu
      : restaurant.menu.filter(
          (item) => item.category === activeCategory
        );

  const getStockBadge = (stock) => {
    const s = stock ?? 100;

    if (s === 0)
      return { label: 'Out of Stock', cls: 'bg-red-100 text-red-600' };

    if (s <= 10)
      return {
        label: `Only ${s} left`,
        cls: 'bg-yellow-100 text-yellow-700'
      };

    return { label: 'In Stock', cls: 'bg-green-100 text-green-600' };
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero Section */}
      <div className="relative h-64 w-full overflow-hidden">
        <img
          src={restaurant.image || restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute bottom-4 left-6 text-white">
          <h1 className="text-3xl font-bold">
            {restaurant.name}
          </h1>
          <p className="text-sm">{restaurant.cuisine}</p>
        </div>
      </div>

      {/* Info Bar */}
      <div className="bg-white shadow-sm p-4 flex flex-wrap gap-6">
        <span className="flex items-center gap-1 text-sm">
          <Star size={16} className="text-orange-500" />
          {restaurant.rating}
        </span>

        <span className="flex items-center gap-1 text-sm">
          <Clock size={16} className="text-orange-500" />
          {restaurant.deliveryTime}
        </span>

        <span className="flex items-center gap-1 text-sm">
          <MapPin size={16} className="text-orange-500" />
          {restaurant.address}
        </span>
      </div>

      {/* Menu */}
      <div className="container mx-auto px-4 py-8">

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm border ${
                activeCategory === cat
                  ? 'bg-orange-500 text-white'
                  : 'bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Items */}
        <div className="grid md:grid-cols-2 gap-6">
          {filteredMenu.map((item) => {
            const stock = item.stock ?? 100;
            const stockBadge = getStockBadge(stock);
            const outOfStock = stock === 0;

            return (
              <div
                key={item._id}
                className="bg-white p-4 rounded-xl shadow-sm flex justify-between"
              >
                <div className="flex-1 pr-4">
                  <h3 className="font-bold">{item.name}</h3>

                  {item.rating > 0 && (
                    <StarRating rating={item.rating} />
                  )}

                  <p className="text-orange-500 font-bold">
                    ₹{item.price}
                  </p>

                  <span
                    className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded mt-2 ${stockBadge.cls}`}
                  >
                    {outOfStock ? (
                      <AlertTriangle size={12} />
                    ) : (
                      <ShieldCheck size={12} />
                    )}
                    {stockBadge.label}
                  </span>

                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={outOfStock}
                    className={`mt-3 px-4 py-1 rounded border text-sm ${
                      outOfStock
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-orange-400 text-orange-500'
                    }`}
                  >
                    <Plus size={14} /> ADD
                  </button>
                </div>

                <div
                  className="w-28 h-28 cursor-pointer"
                  onClick={() =>
                    !outOfStock && setSelectedItem(item)
                  }
                >
                  <img
                    src={item.image || item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};

export default RestaurantDetails;