export interface Product {
  id: number;
  name: string;
  supplier: string;
  unit: string;
  price: number;
  image: string;
  category: string;
  oldPrice?: number; // опционально
  packaging?: string; // "5л ПЭТ, 2шт/кор"
}

export const products: Product[] = [
  {
    id: 1,
    name: "Лапы куриные",
    supplier: "Птицефабрика 'Ряба'",
    unit: "кг",
    price: 100,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf203ckyRJabsvrrvgWi2pepSQlMzO5Lp3fB5BabT7ug&s=10",
    category: "Мясо и птица"
  },
  {
    id: 2,
    name: "Филе куриное",
    supplier: "Птицефабрика 'Ряба'",
    unit: "кг",
    price: 350,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZsj9-b9ZopA0opM3OeCbnc9MpuRIUQfZSybP45SFYQQ&s",
    category: "Мясо и птица"
  },
  {
    id: 3,
    name: "Голень куриная",
    supplier: "Птицефабрика 'Ряба'",
    unit: "кг",
    price: 250,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4oiWpnLGY3Gtzrrh_oY4y03R2qN-YX_3Gnp7fkMppyw&s=10",
    category: "Мясо и птица"
  },
  {
    id: 4,
    name: "Крылья куриные",
    supplier: "Птицефабрика 'Ряба'",
    unit: "кг",
    price: 180,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0rH3t4RJ8coZH40Q7elFCSY1P01mEKHvJEJPmGtU51g&s=10",
    category: "Мясо и птица"
  },
  {
    id: 5,
    name: "Сливки 33%",
    supplier: "Молочный комбинат",
    unit: "шт.",
    price: 280,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1GDgU6BYuZf1k7A_vXaUAtARTelTdK6bsK9B6gdwUMA&s=10",
    category: "Молочные продукты"
  },
  {
    id: 6,
    name: "Сыр для пиццы",
    supplier: "Сыродельный завод",
    unit: "кг",
    price: 650,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLhKOfVsQD2NEopmYEPFAXFN30mIZPs76sU5px3yMgvg&s=10",
    category: "Молочные продукты"
  },
  {
    id: 7,
    name: "Томаты",
    supplier: "Овощебаза 'Урожай'",
    unit: "кг",
    price: 210,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZpGoGSioL-l9HT7_BjgQJHdXvIoR0PTumoU10dEyorw&s=10",
    category: "Овощи"
  },
  {
    id: 8,
    name: "Молоко",
    supplier: "Молочный комбинат",
    unit: "шт.",
    price: 120,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRj7plVMMm5CtixV1znbu-ffD0dQS4fpEHM1WyBRAYc-w&s=10",
    category: "Молочные продукты"
  },
];

export const categories = ["Все", "Мясо и птица", "Молочные продукты", "Овощи"];