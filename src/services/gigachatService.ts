// Сервис для работы с Gigachat API
// Использует мок-данные для демонстрации, так как реальное API требует бэкенд

export interface GigachatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GigachatResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
    index: number;
  }>;
  created: number;
  model: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class GigachatService {
  /**
   * Отправка сообщения в Gigachat (мок-версия)
   */
  async sendMessage(
    messages: GigachatMessage[],
    options: {
      model?: string;
      temperature?: number;
      max_tokens?: number;
    } = {}
  ): Promise<GigachatResponse> {
    // Имитация задержки сети
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const lastMessage = messages[messages.length - 1]?.content || '';
    
    let responseContent = '';
    const useMock = import.meta.env.VITE_USE_GIGACHAT_MOCK === 'true';
    
    if (useMock || !import.meta.env.VITE_GIGACHAT_API_KEY) {
      // Мок-режим или отсутствие API ключа
      responseContent = this.generateMockResponse(lastMessage);
    } else {
      // В реальном приложении: делаем запрос к локальному прокси-серверу,
      // который хранит API-ключ и делает вызов к Gigachat/OpenAI.
      try {
        const resp = await fetch('/api/gigachat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages, options })
        });

        if (!resp.ok) {
          const txt = await resp.text();
          throw new Error(`Gigachat proxy error: ${resp.status} ${txt}`);
        }

        const json = await resp.json();
        // Ожидаем, что прокси возвращает объект в формате GigachatResponse
        responseContent = json.choices?.[0]?.message?.content ?? JSON.stringify(json);
      } catch (err) {
        console.error('Error calling Gigachat proxy:', err);
        responseContent = this.generateMockResponse(lastMessage);
      }
    }
    
    return {
      choices: [
        {
          message: {
            content: responseContent,
            role: 'assistant'
          },
          finish_reason: 'stop',
          index: 0
        }
      ],
      created: Date.now(),
      model: options.model || 'GigaChat-Mock',
      usage: {
        prompt_tokens: lastMessage.length,
        completion_tokens: responseContent.length,
        total_tokens: lastMessage.length + responseContent.length
      }
    };
  }

  /**
   * Генерация мокового ответа со структурированными рекомендациями товаров
   * Возвращает текст с встроенным JSON-блоком <PRODUCT_RECOMMENDATIONS>...</PRODUCT_RECOMMENDATIONS>
   */
  private generateMockResponse(lastMessage: string): string {
    const lowerMessage = lastMessage.toLowerCase();
    
    if (lowerMessage.includes('5000') || lowerMessage.includes('5 000') || lowerMessage.includes('5,000') || 
        lowerMessage.includes('подбери товары') || lowerMessage.includes('подбери продукты')) {
      
      // ID товаров: 2=Филе куриное (350), 6=Сыр для пиццы (650), 7=Томаты (210)
      return `🎯 **Я подобрал для вас оптимальные товары на сумму до 5 000 ₽.**\n\n✨ **Вот мои рекомендации от Gigachat AI:**\n\n### 1. 🍗 Филе куриное\n   • **Цена:** 350 ₽/кг\n   • **Количество:** 3 кг\n   • **Сумма:** 1 050 ₽\n   • **Поставщик:** Птицефабрика "Ряба"\n\n### 2. 🧀 Сыр для пиццы\n   • **Цена:** 650 ₽/кг\n   • **Количество:** 2 кг\n   • **Сумма:** 1 300 ₽\n   • **Поставщик:** Сыродельный завод\n\n### 3. 🍅 Томаты\n   • **Цена:** 210 ₽/кг\n   • **Количество:** 4 кг\n   • **Сумма:** 840 ₽\n   • **Поставщик:** Овощебаза "Урожай"\n\n💰 **Общая сумма подбора:** 3 190 ₽\n\n💡 **Совет:** Все товары подобраны с учетом оптимального соотношения цены и качества для HoReCa бизнеса.\n\n👇 Выберите товары для добавления в корзину:\n\n<PRODUCT_RECOMMENDATIONS>
{"products": [
  {"id": 2, "quantity": 3, "cost": 1050},
  {"id": 6, "quantity": 2, "cost": 1300},
  {"id": 7, "quantity": 4, "cost": 840}
]}
</PRODUCT_RECOMMENDATIONS>`;
    
    } else if (lowerMessage.includes('кури') || lowerMessage.includes('курятина')) {
      // ID товаров: 2=Филе куриное, 3=Голень куриная, 4=Крылья куриные
      return `🍗 **Рекомендации по куриным продуктам:**\n\n1. **Филе куриное** - 350 ₽/кг\n2. **Голень куриная** - 250 ₽/кг\n3. **Крылья куриные** - 180 ₽/кг\n\n💡 **Совет:** Куриное филе идеально подходит для салатов и горячих блюд, голень хороша для гриля, а крылышки популярны в закусках.\n\n<PRODUCT_RECOMMENDATIONS>
{"products": [
  {"id": 2, "quantity": 2, "cost": 700},
  {"id": 3, "quantity": 2, "cost": 500},
  {"id": 4, "quantity": 3, "cost": 540}
]}
</PRODUCT_RECOMMENDATIONS>`;
    
    } else if (lowerMessage.includes('молоч') || lowerMessage.includes('сыр') || lowerMessage.includes('молоко')) {
      // ID товаров: 6=Сыр для пиццы, 5=Сливки, 8=Молоко
      return `🥛 **Рекомендации по молочным продуктам:**\n\n1. **Сыр для пиццы** - 650 ₽/кг\n2. **Сливки 33%** - 280 ₽/шт\n3. **Молоко** - 120 ₽/шт\n\n💡 **Совет:** Для кафе и ресторанов рекомендуем сыр для пиццы в качестве универсального ингредиента.\n\n<PRODUCT_RECOMMENDATIONS>
{"products": [
  {"id": 6, "quantity": 1, "cost": 650},
  {"id": 5, "quantity": 2, "cost": 560},
  {"id": 8, "quantity": 5, "cost": 600}
]}
</PRODUCT_RECOMMENDATIONS>`;
    
    } else if (lowerMessage.includes('овощ') || lowerMessage.includes('томат') || lowerMessage.includes('помидор')) {
      // ID товаров: 7=Томаты
      return `🥦 **Рекомендации по овощам:**\n\n1. **Томаты** - 210 ₽/кг\n2. **Свежие овощи доступны под заказ**\n\n💡 **Совет:** Томаты отлично подходят для салатов, соусов и гарниров.\n\n<PRODUCT_RECOMMENDATIONS>
{"products": [
  {"id": 7, "quantity": 5, "cost": 1050}
]}
</PRODUCT_RECOMMENDATIONS>`;
    
    } else {
      return `🤖 **Привет! Я ИИ-помощник для каталога HoReCa на базе Gigachat.**\n\nЯ могу помочь вам с:\n\n🎯 **Подбором товаров на определенную сумму**\n   Пример: "Подбери товары на сумму до 5 000 ₽"\n\n📊 **Рекомендациями по категориям**\n   Пример: "Что посоветуешь из куриных продуктов?"\n\n💼 **Консультациями для вашего бизнеса**\n   Пример: "Нужны товары для ресторана"\n\n🚀 **Начните диалог, и я помогу вам подобрать оптимальные товары для вашего HoReCa бизнеса!**`;
    }
  }

}

export const gigachatService = new GigachatService();