import React from 'react';
import { ShoppingCart, Sparkles, Brain, Shield, Zap } from 'lucide-react';
import ProductCatalog from './components/ProductCatalog';
import ChatAssistant from './components/ChatAssistant';
import { useCartStore } from './store/cartStore';

function App() {
  const totalItems = useCartStore((state) => state.totalItems);
  const [isAssistantOpen, setIsAssistantOpen] = React.useState(false);

  const getProductWord = (count: number): string => {
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
      return 'товаров';
    }

    if (lastDigit === 1) {
      return 'товар';
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return 'товара';
    }

    return 'товаров';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">HoReCa Каталог</h1>
                <div className="ml-3 px-3 py-1 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-full">
                  <span className="text-sm font-semibold text-blue-700">Gigachat AI</span>
                </div>
              </div>
              <p className="text-gray-600">Профессиональные поставки для ресторанов и отелей</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-3 rounded-xl border border-blue-200">
                  <div className="relative">
                    <ShoppingCart className="w-6 h-6 text-blue-600" />
                    {totalItems > 0 && (
                      <div className="absolute -top-2 -right-2 w-5 h-5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {totalItems}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">В корзине: {totalItems} {getProductWord(totalItems)}</div>
                    <div className="text-xs text-gray-600">Минимум 10 000 ₽</div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsAssistantOpen(true)}
                className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  <Sparkles className="w-5 h-5" />
                </div>
                <span>ИИ-помощник</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Каталог товаров HoReCa</h2>
              <p className="text-gray-600">
                Выбирайте качественные продукты для вашего бизнеса. Все товары сертифицированы для HoReCa сегмента.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center text-sm text-gray-600">
                <Shield className="w-4 h-4 text-green-600 mr-1" />
                <span>Гарантия качества</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Zap className="w-4 h-4 text-blue-600 mr-1" />
                <span>Быстрая доставка</span>
              </div>
            </div>
          </div>
        </div>

        <ProductCatalog />
      </main>

      {/* AI Assistant */}
      <ChatAssistant isOpen={isAssistantOpen} onClose={() => setIsAssistantOpen(false)} />

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-900 to-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="mb-4">
              <div className="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 rounded-full mb-3">
                <Brain className="w-4 h-4 mr-2" />
                <span className="text-sm font-semibold">Powered by Gigachat AI</span>
              </div>
            </div>
            <p className="text-gray-300">© 2026 HoReCa Каталог. Все права защищены.</p>
            <p className="text-gray-400 text-sm mt-2">Профессиональные решения для ресторанов, отелей и кафе</p>
            <div className="mt-4 flex justify-center gap-6 text-sm text-gray-400">
              <span>Тестовое задание для Frontend-разработчика</span>
              <span>•</span>
              <span>Интеграция с Gigachat API</span>
              <span>•</span>
              <span>React + TypeScript</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;