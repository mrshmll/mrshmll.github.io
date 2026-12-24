export const papers = [
  "#e7cb8d",
  "#eeeae0",
  "#c4cec0",
  "#d3cbbb",
  "#ebae90",
  "#eeeae0",
];

export const contacts = [
  { name: "GitHub", url: "https://github.com/mrshmll" },
  { name: "Telegram", url: "https://t.me/marshmll" },
  { name: "4PDA", url: "https://4pda.to/forum/index.php?showuser=12310546" },
];
export const thoughts = [
  {
    date: "24.12.26",
    tag: "except",
    text: "хочу видеть, какой агент сейчас правит файл и зачем.",
  },
  {
    date: "24.12.26",
    tag: "linux",
    text: "надо бы сохранить конфиг. до следующего «а что если».",
  },
  {
    date: "24.12.26",
    tag: "prism",
    text: "одна очередь на два сервиса. а что делать с дублями?",
  },
  {
    date: "24.12.26",
    tag: "rom",
    text: "сначала снять лог. потом ещё раз прошивать.",
  },
  { date: "24.12.26", tag: "desk", text: "красные свитчи всё-таки оставить." },
  {
    date: "24.12.26",
    tag: "rust",
    text: "как быстро pure.gram откроет чат без сети?",
  },
];
export const projects: {
  name: string;
  status: "SHIPPING" | "WIP" | "LAB";
  stack: string;
  text: string;
  url?: string;
}[] = [
  {
    name: "except.",
    status: "WIP",
    stack: "Go + Wails",
    text: "Локальный оркестратор ИИ-агентов. Запуск и координация агентов в одном десктопном приложении.",
  },
  {
    name: "pure.gram.",
    status: "WIP",
    stack: "Rust",
    text: "Кроссплатформенный Telegram-клиент на Rust.",
  },
  {
    name: "prism.",
    status: "WIP",
    stack: "SoundCloud + YouTube Music",
    text: "Единый музыкальный клиент для SoundCloud и YouTube Music.",
  },
  {
    name: "recovere.",
    status: "LAB",
    stack: "Android",
    text: "Кастомное Android recovery нового поколения для установки прошивок и восстановления системы.",
  },
  {
    name: "stalemate.",
    status: "LAB",
    stack: "Prototype",
    text: "В разработке. Детали и стек пока не опубликованы.",
  },
  {
    name: "krypton.",
    status: "LAB",
    stack: "Prototype",
    text: "В разработке. Детали и стек пока не опубликованы.",
  },
];
