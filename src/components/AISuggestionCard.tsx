import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import type { Product } from '../data/products';

interface AISuggestionCardProps {
  product: Product;
  quantity: number;
  onAdded?: () => void;
}

const AISuggestionCard: React.FC<AISuggestionCardProps> = ({
  product,
  quantity: initialQuantity,
  onAdded
}) => {
  const addToCart = useCartStore((state) => state.addToCart);
  const [quantity, setQuantity] = useState<number>(initialQuantity);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    if (onAdded) {
      onAdded();
    }
  };

  const handleQuantityChange = (value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue > 0 && numValue <= 100) {
      setQuantity(numValue);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 max-w-sm">
      <div className="relative">
        {/* Изображение */}
        <div className="h-48 overflow-hidden bg-gray-100">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://via.placeholder.com/400x300/3b82f6/ffffff?text=${encodeURIComponent(product.name)}`;
            }}
          />
        </div>

        {/* Бейдж категории */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm border border-blue-200 rounded-full text-xs font-semibold text-blue-700">
            {product.category}
          </span>
        </div>

        {/* Бейдж "Рекомендация ИИ" */}
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-semibold rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            ИИ рекомендует
          </span>
        </div>
      </div>

      <div className="p-4">
        {/* Название и поставщик */}
        <div className="mb-3">
          <h3 className="font-bold text-gray-900 text-base leading-tight">{product.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">Поставщик: {product.supplier}</p>
        </div>

        {/* Цена и единица */}
        <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-100">
          <div>
            <span className="text-2xl font-bold text-gray-900">{product.price} ₽</span>
            <span className="text-xs text-gray-500 ml-1">/ {product.unit}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-green-600">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            В наличии
          </div>
        </div>

        {/* Количество и добавление в корзину */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center flex-shrink-0">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-l-md hover:bg-gray-50 text-sm"
            >
              −
            </button>
            <input
              type="number"
              min="1"
              max="100"
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="w-12 h-8 text-center border-y border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
            />
            <button
              onClick={() => setQuantity(Math.min(100, quantity + 1))}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-r-md hover:bg-gray-50 text-sm"
            >
              +
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={added}
            className={`flex-1 py-2 px-3 rounded-lg text-white font-medium transition-all duration-300 flex items-center justify-center gap-1.5 text-sm ${added
                ? 'bg-green-600 hover:bg-green-700 from-green-600 to-green-700'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-md'
              }`}
          >
            <Plus className="w-4 h-4" />
            <span>{added ? 'Добавлено' : 'В корзину'}</span>
          </button>
        </div>

        {/* Итог и доп. информация */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Итого:</span>
            <span className="text-base font-bold text-gray-900">{product.price * quantity} ₽</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>🚚 2-3 часа</span>
            <span>🛡️ Гарантия</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISuggestionCard;