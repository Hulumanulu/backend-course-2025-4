# Fast-XML-Parser Documentation

## Основні особливості роботи з пакетом:

1. **XMLBuilder** - для створення XML з JavaScript обєктів
2. **Простий синтаксис** - обєкт автоматично конвертується в XML
3. **Підтримка атрибутів** - через ignoreAttributes: false
4. **Форматування** - format: true для читабельного виводу

## Приклад використання:

const { XMLBuilder } = require(fast-xml-parser);
const builder = new XMLBuilder({
  ignoreAttributes: false,
  format: true
});
const xml = builder.build({ root: { item: value } });

