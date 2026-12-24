export type Review = {
  id: number;
  text: string;
  author: string;
  car: string;
};

/** 20 слотов для отзывов. Замените text, author и car на реальные данные. */
export const reviews: Review[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  text: "Место для отзыва клиента",
  author: "Имя клиента",
  car: "Марка и модель автомобиля",
}));
