import React, { useState } from 'react';
import { Sparkles, X, MessageSquare } from 'lucide-react';
import { products } from '../data/products';
import AISuggestionCard from './AISuggestionCard';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  suggestions?: Array<{
    productId: number;
    quantity: number;
    cost: number;
  }>;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Привет! Я ИИ-помощник для подбора товаров. Напишите мне 'Подбери товары на сумму до 5 000 ₽' для получения рекомендаций.",
      isUser: false,
    }
  ]);
  const [inputText, setInputText] = useState('');

  const generateRecommendations = () => {
    const budget = 5000;
    const availableProducts = [...products]
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);

    const suggestions = availableProducts.map(product => {
      const maxQuantity = Math.floor(budget / product.price);
      const quantity = Math.min(Math.floor(maxQuantity * 0.3), 10);
      const cost = product.price * quantity;

      return {
        productId: product.id,
        quantity,
        cost
      };
    });

    const totalCost = suggestions.reduce((sum, s) => sum + s.cost, 0);

    return {
      text: `Я подобрал для вас товары на сумму до 5 000 ₽. Вот мои рекомендации (общая сумма: ${totalCost} ₽):`,
      suggestions
    };
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    // Добавляем сообщение пользователя
    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      isUser: true,
    };

    setMessages(prev => [...prev, userMessage]);

    // Очищаем поле ввода
    setInputText('');

    // Генерируем ответ
    setTimeout(() => {
      if (inputText.includes('5000') || inputText.includes('5 000') || inputText.includes('5,000')) {
        const response = generateRecommendations();

        const aiMessage: Message = {
          id: messages.length + 2,
          text: response.text,
          isUser: false,
          suggestions: response.suggestions,
        };

        setMessages(prev => [...prev, aiMessage]);
      } else {
        const aiMessage: Message = {
          id: messages.length + 2,
          text: "Я могу помочь подобрать товары. Попробуйте написать: 'Подбери товары на сумму до 5 000 ₽'",
          isUser: false,
        };

        setMessages(prev => [...prev, aiMessage]);
      }
    }, 500);
  };

  const handleAddProduct = (productId: number, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      // Товар уже добавлен через AISuggestionCard, здесь только сообщение в чат
      const aiMessage: Message = {
        id: messages.length + 1,
        text: `${product.name} добавлен в корзину. Количество: ${quantity} ${product.unit}. Сумма: ${product.price * quantity} ₽`,
        isUser: false,
      };

      setMessages(prev => [...prev, aiMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Chat Panel */}
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="relative w-screen max-w-md">
          <div className="flex h-full flex-col bg-white shadow-xl">
            {/* Header */}
            <div className="bg-primary-600 px-4 py-6 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Sparkles className="h-6 w-6 text-white" />
                  <h2 className="ml-3 text-lg font-semibold text-white">
                    ИИ-помощник HoReCa
                  </h2>
                </div>
                <button
                  type="button"
                  className="rounded-md text-white hover:text-gray-200 focus:outline-none"
                  onClick={onClose}
                >
                  <span className="sr-only">Закрыть</span>
                  <X className="h-6 w-6" />
                </button>
              </div>
              <p className="mt-1 text-sm text-primary-100">
                Помогаю подбирать товары для вашего бизнеса
              </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id}>
                    <div className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${message.isUser
                          ? 'bg-primary-600 text-white rounded-br-none'
                          : 'bg-gray-100 text-gray-900 rounded-bl-none'
                          }`}
                      >
                        <p className="text-sm">{message.text}</p>
                      </div>
                    </div>

                    {/* Suggestions */}
                    {message.suggestions && (
                      <div className="mt-3 space-y-3">
                        {message.suggestions.map((suggestion, index) => {
                          const product = products.find(p => p.id === suggestion.productId);
                          if (!product) return null;

                          return (
                            <AISuggestionCard
                              key={index}
                              product={product}
                              quantity={suggestion.quantity}
                              onAdded={() => handleAddProduct(product.id, suggestion.quantity)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex space-x-4">
                <div className="flex-1">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Напишите сообщение..."
                    className="block w-full rounded-lg border border-gray-300 px-4 py-3 text-sm placeholder-gray-500 focus:border-primary-500 focus:ring-primary-500"
                    rows={2}
                  />
                </div>
                <div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputText.trim()}
                    className="inline-flex items-center rounded-lg bg-primary-600 px-4 py-3 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="mt-2 text-center">
                <button
                  onClick={() => setInputText("Подбери товары на сумму до 5 000 ₽")}
                  className="inline-flex items-center text-sm text-primary-600 hover:text-primary-800"
                >
                  <Sparkles className="mr-1 h-4 w-4" />
                  Попробуйте: "Подбери товары на сумму до 5 000 ₽"
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;