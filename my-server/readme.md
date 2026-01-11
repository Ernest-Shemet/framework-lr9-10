# Mega Node.js API Server

Сервер на чистом Node.js, реализующий API для 4-х предметных областей одновременно.

## Запуск
1. `node index.js`
2. Открыть [http://localhost:3000](http://localhost:3000)

---

## Варианты и Данные

### 1. Армия (Army)
* **GET/POST/PUT/DELETE** `/soldiers`
    * `name` (string)
    * `rank` (number)
    * `isActive` (boolean)
    * `enlistmentDate` (Date string)
    * `skills` (Array)
* **GET/POST/PUT/DELETE** `/vehicles`
    * `model` (string)
    * `serialNumber` (number)
    * `isOperational` (boolean)
    * `manufactureDate` (Date string)
    * `crewMembers` (Array)

### 2. Бассейн (Pool)
* **GET/POST/PUT/DELETE** `/swimmers`
    * `name` (string): Имя пловца
    * `age` (number): Возраст
    * `hasSubscription` (boolean): Есть ли абонемент
    * `lastVisit` (Date string): Дата последнего визита
    * `styles` (Array): Стили плавания
* **GET/POST/PUT/DELETE** `/coaches`
    * `name` (string): Имя тренера
    * `experienceYears` (number): Опыт
    * `isCertified` (boolean): Есть ли сертификат
    * `hireDate` (Date string): Дата найма
    * `specializations` (Array): Специализация

### 3. Паттерны (Programming Patterns)
* **GET/POST/PUT/DELETE** `/patterns`
    * `name` (string)
    * `complexity` (number)
    * `isPopular` (boolean)
    * `addedDate` (Date string)
    * `tags` (Array)
* **GET/POST/PUT/DELETE** `/antipatterns`
    * `name` (string)
    * `riskLevel` (number)
    * `isFixable` (boolean)
    * `discoveryDate` (Date string)
    * `affectedLanguages` (Array)

### 4. Магазин алкоголя (Alcohol Store)
* **GET/POST/PUT/DELETE** `/drinks`
    * `name` (string)
    * `abv` (number): Градус
    * `inStock` (boolean)
    * `productionDate` (Date string)
    * `ingredients` (Array)
* **GET/POST/PUT/DELETE** `/suppliers`
    * `companyName` (string)
    * `rating` (number)
    * `isActive` (boolean)
    * `contractDate` (Date string)
    * `regions` (Array)

---

## Особенности реализации
1. **Ядро (Framework.js)**: Самописная реализация роутера и middleware.
2. **База данных**: Хранение данных в локальных `.json` файлах в папке `data/`.
3. **Неидемпотентность PATCH**: При каждом PATCH-запросе сервер автоматически обновляет поле `_lastUpdated` и инкрементирует счетчик `_version`, даже если данные тела запроса не менялись.
