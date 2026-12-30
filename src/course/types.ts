export type Value = null | boolean | number | string | Value[] | {[key: string]: Value};
export type TestCase = {name: string; input: Value; expected: Value; invoke?: string; status?: number};
export type Lesson = {
  id: number; module: number; title: string; theory: string; task: string;
  starter: string; hints: string[]; cases: TestCase[]; explanation: string; pitfalls: string;
  mode: 'text'|'json'; invoke?: string; visual?: 'array'|'loop'|'class'|'http';
};
export const modules = [
  {title:'Основы PHP', caption:'Синтаксис, значения, строки', level:'Начальный', icon:'terminal'},
  {title:'Управление потоком', caption:'Условия, циклы, ветвления', level:'Базовый', icon:'workflow'},
  {title:'Работа с данными', caption:'Массивы, фильтры, подсчёт', level:'Базовый', icon:'layers'},
  {title:'Функции', caption:'Контракты, типы, ошибки', level:'Средний', icon:'function'},
  {title:'Объектная модель', caption:'Классы, интерфейсы, ООП', level:'Средний', icon:'box'},
  {title:'Веб-разработка', caption:'Запросы, формы, JSON', level:'Продвинутый', icon:'globe'},

] as const;
export type Edition = {id:'web'; name:string; lessons:Lesson[];};
