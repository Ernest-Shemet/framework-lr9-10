const Application = require('./framework');
const { readData, writeData } = require('./db');

const app = new Application();
const PORT = 3000;

// Middleware: Логгер запросов
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// Генератор ID
const generateId = () => Math.random().toString(36).substr(2, 9);

/**
 * УНИВЕРСАЛЬНАЯ ФУНКЦИЯ ДЛЯ СОЗДАНИЯ CRUD РОУТОВ
 * @param {string} endpoint - Путь (например, '/soldiers')
 * @param {string} filename - Имя файла (например, 'soldiers.json')
 * @param {function} itemGenerator - Функция создания объекта с дефолтными/рандомными данными
 */
function registerEntityRoutes(endpoint, filename, itemGenerator) {
    
    // 1. GET ALL
    app.get(endpoint, async (req, res) => {
        const items = await readData(filename);
        res.json(items);
    });

    // 2. GET BY ID
    app.get(`${endpoint}/:id`, async (req, res) => {
        const items = await readData(filename);
        const item = items.find(i => i.id === req.params.id);
        item ? res.json(item) : res.status(404).json({ error: 'Not found' });
    });

    // 3. POST (Create)
    app.post(endpoint, async (req, res) => {
        const items = await readData(filename);
        // Смешиваем рандомные данные с теми, что пришли в body
        const rawData = itemGenerator(); 
        const newItem = { 
            ...rawData, 
            ...req.body, 
            id: generateId() // ID всегда генерируем сами
        };
        
        items.push(newItem);
        await writeData(filename, items);
        res.status(201).json(newItem);
    });

    // 4. PUT (Full Update)
    app.put(`${endpoint}/:id`, async (req, res) => {
        const items = await readData(filename);
        const index = items.findIndex(i => i.id === req.params.id);
        
        if (index !== -1) {
            // Берем дефолтный шаблон, чтобы гарантировать структуру, накладываем старые данные, сверху новые
            const updatedItem = {
                ...items[index], // Сохраняем старые поля, если их нет в body (или можно сделать жесткую замену)
                ...req.body,
                id: req.params.id // ID менять нельзя
            };
            items[index] = updatedItem;
            await writeData(filename, items);
            res.json(updatedItem);
        } else {
            res.status(404).json({ error: 'Not found' });
        }
    });

    // 5. PATCH (Partial Update + Non-idempotent side effect)
    app.patch(`${endpoint}/:id`, async (req, res) => {
        const items = await readData(filename);
        const item = items.find(i => i.id === req.params.id);
        
        if (item) {
            Object.assign(item, req.body);
            
            // Реализация НЕИДЕМПОТЕНТНОСТИ (как в задании)
            // При каждом патче обновляем метку времени или счетчик изменений
            item._lastUpdated = new Date().toISOString();
            item._version = (item._version || 0) + 1;

            await writeData(filename, items);
            res.json(item);
        } else {
            res.status(404).json({ error: 'Not found' });
        }
    });

    // 6. DELETE
    app.delete(`${endpoint}/:id`, async (req, res) => {
        let items = await readData(filename);
        const newItems = items.filter(i => i.id !== req.params.id);
        
        if (items.length !== newItems.length) {
            await writeData(filename, newItems);
            res.json({ message: 'Deleted successfully' });
        } else {
            res.status(404).json({ error: 'Not found' });
        }
    });
}

// ==========================================
// ОПИСАНИЕ СУЩНОСТЕЙ (ГЕНЕРАТОРЫ ДАННЫХ)
// ==========================================

// --- ВАРИАНТ 1: АРМИЯ ---
const genSoldier = () => ({
    name: "Unknown Soldier",
    rank: Math.floor(Math.random() * 10) + 1, // number
    isActive: true, // boolean
    enlistmentDate: new Date().toISOString(), // Date string
    skills: ["recruit"] // Array
});

const genVehicle = () => ({
    model: "Tank T-90",
    serialNumber: Math.floor(Math.random() * 100000),
    isOperational: true,
    manufactureDate: "2010-01-01",
    crewMembers: ["Driver", "Gunner"]
});

// --- ВАРИАНТ 2: БАССЕЙН ---
const genSwimmer = () => ({
    name: "Swimmer Name",
    age: 18 + Math.floor(Math.random() * 40),
    hasSubscription: true,
    lastVisit: new Date().toISOString(),
    styles: ["crawl", "breaststroke"]
});

const genCoach = () => ({
    name: "Coach Name",
    experienceYears: Math.floor(Math.random() * 20),
    isCertified: true,
    hireDate: "2015-05-20",
    specializations: ["kids", "pro"]
});

// --- ВАРИАНТ 3: ПАТТЕРНЫ ---
const genPattern = () => ({
    name: "Singleton",
    complexity: 1, // 1-5
    isPopular: true,
    addedDate: new Date().toISOString(),
    tags: ["creational", "basic"]
});

const genAntipattern = () => ({
    name: "God Object",
    riskLevel: 10,
    isFixable: true,
    discoveryDate: "2000-01-01",
    affectedLanguages: ["Java", "PHP"]
});

// --- ВАРИАНТ 4: АЛКОМАРКЕТ ---
const genDrink = () => ({
    name: "Whiskey",
    abv: 40, // % алкоголя
    inStock: true,
    productionDate: "2022-01-01",
    ingredients: ["grain", "water"]
});

const genSupplier = () => ({
    companyName: "Global Spirits",
    rating: 4.5,
    isActive: true,
    contractDate: new Date().toISOString(),
    regions: ["EU", "USA"]
});

// ==========================================
// РЕГИСТРАЦИЯ МАРШРУТОВ
// ==========================================

// Армия
registerEntityRoutes('/soldiers', 'soldiers.json', genSoldier);
registerEntityRoutes('/vehicles', 'vehicles.json', genVehicle);

// Бассейн
registerEntityRoutes('/swimmers', 'swimmers.json', genSwimmer);
registerEntityRoutes('/coaches', 'coaches.json', genCoach);

// Паттерны
registerEntityRoutes('/patterns', 'patterns.json', genPattern);
registerEntityRoutes('/antipatterns', 'antipatterns.json', genAntipattern);

// Магазин алкоголя
registerEntityRoutes('/drinks', 'drinks.json', genDrink);
registerEntityRoutes('/suppliers', 'suppliers.json', genSupplier);


// Главная страница со списком
app.get('/', (req, res) => {
    res.send(`
        <h1>Mega API Server (4 Variants)</h1>
        <ul>
            <li><a href="/soldiers">/soldiers</a> (Army)</li>
            <li><a href="/vehicles">/vehicles</a> (Army)</li>
            <li><a href="/swimmers">/swimmers</a> (Pool)</li>
            <li><a href="/coaches">/coaches</a> (Pool)</li>
            <li><a href="/patterns">/patterns</a> (Programming)</li>
            <li><a href="/antipatterns">/antipatterns</a> (Programming)</li>
            <li><a href="/drinks">/drinks</a> (Alcohol Store)</li>
            <li><a href="/suppliers">/suppliers</a> (Alcohol Store)</li>
        </ul>
    `);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Available endpoints: 8 entities loaded.`);
});
