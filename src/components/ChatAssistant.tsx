import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, ShoppingCart, Send, Bot, User, Brain, Zap, Shield, Clock } from 'lucide-react';
import { products } from '../data/products';
import { useCartStore } from '../store/cartStore';
import AISuggestionCard from './AISuggestionCard';
import { gigachatService } from '../services/gigachatService';

interface ChatAssistantProps {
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
  isTyping?: boolean;
}

interface ChatProduct {
  id: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
  unit: string;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ isOpen, onClose }) => {
  const totalItems = useCartStore((state) => state.totalItems);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Привет! Я ИИ-помощник для подбора товаров HoReCa. Напишите мне 'Подбери товары на сумму до 5 000 ₽' для получения персонализированных рекомендаций. Работаю на технологии Gigachat от Сбера! 🚀",
      isUser: false,
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [chatProducts, setChatProducts] = useState<ChatProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  /**
   * Парсит ответ от Gigachat и извлекает структурированные рекомендации
   */
  const parseRecommendations = (aiResponse: string): Array<{ productId: number; quantity: number; cost: number }> | null => {
    try {
      // Ищем JSON-блок <PRODUCT_RECOMMENDATIONS>...</PRODUCT_RECOMMENDATIONS>
      const match = aiResponse.match(/<PRODUCT_RECOMMENDATIONS>([\s\S]*?)<\/PRODUCT_RECOMMENDATIONS>/);
      if (!match) return null;

      const jsonStr = match[1];
      const data = JSON.parse(jsonStr) as unknown;

      // Валидируем структуру и возвращаем suggestions
      if (
        typeof data === 'object' &&
        data !== null &&
        'products' in data &&
        Array.isArray((data as { products: unknown }).products)
      ) {
        return ((data as { products: unknown }).products as Array<unknown>).map((item) => {
          if (typeof item !== 'object' || item === null) {
            return { productId: 0, quantity: 1, cost: 0 };
          }

          const productItem = item as { [key: string]: unknown };
          return {
            productId: Number(productItem.id) || 0,
            quantity: Number(productItem.quantity) || 1,
            cost: Number(productItem.cost) || 0
          };
        });
      }
    } catch (err) {
      console.error('Failed to parse recommendations:', err);
    }
    return null;
  };

  /**
   * Очищает ответ от структурированного JSON-блока перед отображением пользователю
   */
  const cleanResponseForDisplay = (text: string): string => {
    return text.replace(/<PRODUCT_RECOMMENDATIONS>[\s\S]*?<\/PRODUCT_RECOMMENDATIONS>/g, '').trim();
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    // Добавляем сообщение пользователя
    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      isUser: true,
    };

    setMessages(prev => [...prev, userMessage]);

    // Очищаем поле ввода
    setInputText('');
    setError(null);
    setIsLoading(true);

    // Добавляем индикатор набора текста
    const typingMessage: Message = {
      id: messages.length + 2,
      text: "",
      isUser: false,
      isTyping: true
    };

    setMessages(prev => [...prev, typingMessage]);

    try {
      // Отправляем запрос в Gigachat (мок-версия или реальный API)
      const response = await gigachatService.sendMessage([
        {
          role: 'user',
          content: inputText
        }
      ]);

      // Убираем индикатор набора
      setMessages(prev => prev.filter(msg => !msg.isTyping));

      // Получаем ответ от Gigachat
      const aiResponse = response.choices[0]?.message?.content || '';

      // Парсим рекомендации из ответа
      const suggestions = parseRecommendations(aiResponse);

      // Очищаем ответ от JSON-блока перед отображением
      const cleanedResponse = cleanResponseForDisplay(aiResponse);

      const aiMessage: Message = {
        id: messages.length + 3,
        text: cleanedResponse,
        isUser: false,
        suggestions: suggestions || undefined,
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (err) {
      console.error('ChatAssistant sendMessage error:', err);
      // Убираем индикатор набора
      setMessages(prev => prev.filter(msg => !msg.isTyping));
      setError('Не удалось получить ответ от Gigachat. Повторите запрос позже.');

      const aiMessage: Message = {
        id: messages.length + 3,
        text: "🤖 Сервис Gigachat временно недоступен. Попробуйте отправить запрос снова через минуту.",
        isUser: false,
      };

      setMessages(prev => [...prev, aiMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProduct = (productId: number, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      // Товар уже добавлен через AISuggestionCard, здесь только логика истории чата
      const newProduct: ChatProduct = {
        id: productId,
        name: product.name,
        price: product.price,
        quantity,
        total: product.price * quantity,
        unit: product.unit
      };

      setChatProducts(prev => [...prev, newProduct]);

      // Добавляем сообщение о добавлении
      const aiMessage: Message = {
        id: messages.length + 1,
        text: `✅ **${product.name} успешно добавлен в корзину!**\n\n📊 **Детали заказа:**\n• Количество: ${quantity} ${product.unit}\n• Цена за единицу: ${product.price} ₽/${product.unit}\n• Итоговая сумма: ${product.price * quantity} ₽\n\n🛒 **Товар доступен в корзине для оформления заказа.**`,
        isUser: false,
      };

      setMessages(prev => [...prev, aiMessage]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const calculateTotal = () => {
    return chatProducts.reduce((sum, product) => sum + product.total, 0);
  };

  const getAiPromptExamples = () => [
    "Подбери товары на сумму до 5 000 ₽",
    "Что посоветуешь из куриных продуктов?",
    "Покажи молочные продукты для кафе",
    "Нужны овощи для ресторана"
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Chat Panel */}
      <div className="absolute inset-y-0 right-0 flex max-w-full">
        <div className="relative w-screen max-w-2xl">
          <div className="flex h-full bg-white shadow-2xl">
            {/* Left Panel - Chat */}
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Brain className="h-7 w-7 text-white" />
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <h2 className="text-xl font-bold text-white">
                          HoReCa ИИ-Помощник
                        </h2>
                        <div className="ml-3 px-2 py-1 bg-white/30 rounded-full">
                          <span className="text-xs font-semibold text-white">Gigachat</span>
                        </div>
                      </div>
                      <div className="flex items-center mt-1">
                        <Clock className="h-3 w-3 text-blue-200 mr-1" />
                        <p className="text-sm text-blue-100">
                          Онлайн-консультант для вашего бизнеса
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rounded-xl p-2 text-white hover:bg-white/20 focus:outline-none transition-colors"
                    onClick={onClose}
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto py-6 px-2 bg-gradient-to-b from-gray-50 to-gray-100">
                <div className="space-y-6">
                  {messages.map((message) => (
                    <div key={message.id} className="animate-fadeIn">
                      {message.isTyping ? (
                        <div className="flex justify-start">
                          <div className="flex max-w-[85%]">
                            <div className="mr-3 mt-2">
                              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full">
                                <Bot className="h-5 w-5 text-white" />
                              </div>
                            </div>
                            <div className="bg-white text-gray-900 shadow-sm rounded-2xl rounded-bl-none border border-gray-200 px-4 py-3">
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse delay-150"></div>
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse delay-300"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                            <div className="flex max-w-[85%]">
                              {!message.isUser && (
                                <div className="mr-3 mt-2">
                                  <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-md">
                                    <Bot className="h-5 w-5 text-white" />
                                  </div>
                                </div>
                              )}
                              <div
                                className={`rounded-2xl px-5 py-4 shadow-sm ${message.isUser
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none shadow-lg'
                                  : 'bg-white text-gray-900 rounded-bl-none border border-gray-200'
                                  }`}
                              >
                                <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                                {!message.isUser && (
                                  <div className="mt-2 pt-2 border-t border-gray-100">
                                    <div className="flex items-center text-xs text-gray-500">
                                      <Zap className="h-3 w-3 mr-1" />
                                      <span>Powered by Gigachat AI</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                              {message.isUser && (
                                <div className="ml-3 mt-2">
                                  <div className="p-2 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full shadow-sm">
                                    <User className="h-5 w-5 text-gray-600" />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Suggestions */}
                          {message.suggestions && (
                            <div className="mt-4 ml-4 space-y-6">
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                                <div className="flex items-center mb-3">
                                  <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                                  <h3 className="font-semibold text-blue-800">Рекомендации товаров</h3>
                                </div>
                                <div className="grid grid-cols-1 gap-4">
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
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input */}
              <div className="border-t border-gray-200 p-4 bg-white shadow-lg">
                {/* Примеры промптов */}
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-gray-700">Примеры запросов:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {getAiPromptExamples().map((example, index) => (
                      <button
                        key={index}
                        onClick={() => setInputText(example)}
                        className="px-3 py-1.5 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-1">
                    <div className="relative">
                      <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Задайте вопрос ИИ-помощнику..."
                        className="block w-full rounded-xl border-2 border-gray-300 px-4 py-3 text-sm placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none shadow-sm"
                        rows={2}
                        disabled={isLoading}
                      />
                      <div className="absolute bottom-3 right-3 flex items-center gap-2">
                        {isLoading && (
                          <div className="flex items-center text-blue-600 text-xs">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mr-1"></div>
                            Обработка...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputText.trim() || isLoading}
                      className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 h-full shadow-lg hover:shadow-xl"
                    >
                      {isLoading ? (
                        <div className="flex items-center">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          <span>Отправка...</span>
                        </div>
                      ) : (
                        <>
                          <Send className="h-5 w-5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center">
                    <Shield className="h-3 w-3 mr-1 text-green-600" />
                    <span>Безопасное соединение с Gigachat API</span>
                  </div>
                  <span>Нажмите Enter для отправки</span>
                </div>
              </div>
            </div>

            {/* Right Panel - Cart Summary */}
            <div className="w-80 border-l border-gray-200 flex flex-col bg-gradient-to-b from-white to-gray-50">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <ShoppingCart className="h-6 w-6 text-blue-600 mr-2" />
                    <div>
                      <h3 className="font-bold text-gray-900">Корзина из чата</h3>
                      <p className="text-xs text-gray-600 mt-1">Товары добавленные через ИИ</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full">
                    <span className="text-sm font-semibold">{totalItems} шт.</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {chatProducts.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mb-4">
                      <ShoppingCart className="h-8 w-8 text-blue-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-600 mb-2">Корзина пуста</p>
                    <p className="text-xs text-gray-500">Добавляйте товары через рекомендации ИИ</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chatProducts.map((product) => (
                      <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm">{product.name}</h4>
                            <div className="flex items-center mt-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              <span className="text-xs text-gray-600">В корзине</span>
                            </div>
                          </div>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded">
                            ID: {product.id}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Цена:</span>
                            <span className="font-bold">{product.price} ₽/{product.unit}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Количество:</span>
                            <span className="font-semibold">{product.quantity} {product.unit}</span>
                          </div>
                          <div className="flex justify-between pt-2 border-t border-gray-100">
                            <span className="font-bold text-gray-700">Итого:</span>
                            <span className="font-bold text-lg text-blue-700">{product.total} ₽</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 bg-white p-4 shadow-inner">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Всего товаров:</span>
                    <span className="font-semibold">{chatProducts.length}</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span className="font-bold text-gray-900">Общая сумма:</span>
                    <span className="font-bold text-2xl text-blue-700">{calculateTotal()} ₽</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        if (chatProducts.length > 0) {
                          setChatProducts([]);
                          const aiMessage: Message = {
                            id: messages.length + 1,
                            text: "🗑️ **Список добавленных товаров очищен.**\n\nВы можете добавить новые товары через рекомендации ИИ.",
                            isUser: false,
                          };
                          setMessages(prev => [...prev, aiMessage]);
                        }
                      }}
                      disabled={chatProducts.length === 0}
                      className="py-2 px-4 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Очистить список
                    </button>
                    <button
                      onClick={() => {
                        const aiMessage: Message = {
                          id: messages.length + 1,
                          text: "📋 **Обновление корзины:**\n\n• Товаров в корзине: " + totalItems + "\n• Сумма из чата: " + calculateTotal() + " ₽\n\n🛒 **Вы можете продолжить покупки или перейти к оформлению заказа.**",
                          isUser: false,
                        };
                        setMessages(prev => [...prev, aiMessage]);
                      }}
                      className="py-2 px-4 rounded-lg text-sm font-medium bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-colors"
                    >
                      Обновить
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;