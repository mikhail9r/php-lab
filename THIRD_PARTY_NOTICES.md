# Сведения о сторонних компонентах

Версии прямых зависимостей определены в package.json. Сгенерированный lockfile после установки фиксирует точные версии всего дерева. Тексты лицензий поставляются в самих npm-пакетах. Релизный скрипт собирает доступные тексты лицензий в `licenses/` рядом со статическими ресурсами.

| Компонент | Заявленная лицензия | Источник |
|---|---|---|
| WordPress PHP.wasm, @php-wasm/universal, @php-wasm/web-8-4 | GPL-2.0-or-later | https://github.com/WordPress/wordpress-playground |
| PHP 8.4 (компилированный интерпретатор) | PHP License 3.01 и лицензии зависимостей | https://www.php.net/license/ |
| React, React DOM | MIT | https://github.com/facebook/react |
| Lezer Highlight | MIT | https://github.com/lezer-parser/highlight |
| CodeMirror и языковой пакет PHP | MIT | https://github.com/codemirror |
| Lucide React | ISC | https://github.com/lucide-icons/lucide |
| Onest, JetBrains Mono (Fontsource) | OFL-1.1 | https://github.com/fontsource/fontsource |
| Vite, @vitejs/plugin-react | MIT | https://github.com/vitejs/vite |
| TypeScript | Apache-2.0 | https://github.com/microsoft/TypeScript |

Перед распространением сборки проверьте условия распространения PHP.wasm, включая предоставление соответствующих исходников GPL-компонентов, патчей и инструкций сборки для точной используемой версии. Ссылка только на текущий trunk не заменяет соответствующие исходные тексты. PHP Lab не объявляет лицензию собственного кода без решения автора. Этот файл — инвентаризация, не юридическое заключение.
