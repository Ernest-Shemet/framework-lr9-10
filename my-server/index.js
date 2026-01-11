const Application = require('./framework');
const { readData, writeData } = require('./db');

const app = new Application();
const PORT = 3000;

const SOLDIERS_FILE = 'soldiers.json';
const VEHICLES_FILE = 'vehicles.json';

// --- Middleware: Логгер ---
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// --- Вспомогательные функции ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- РОУТЫ: СОЛДАТЫ (Soldiers) ---
// Типы: name (string), rank (number), isActive (boolean), enlistmentDate (Date string), skills (Array)

// 1. GET /soldiers
app.get('/soldiers', async (req, res) => {
    const soldiers = await readData(SOLDIERS_FILE);
    res.json(soldiers);
});

// 2. GET /soldiers/:id
app.get('/soldiers/:id', async (req, res) => {
    const soldiers = await readData(SOLDIERS_FILE);
    const soldier = soldiers.find(s => s.id === req.params.id);
    
    if (soldier) {
        res.json(soldier);
    } else {
        res.status(404).json({ error: 'Soldier not found' });
    }
});

// 3. POST /soldiers
app.post('/soldiers', async (req, res) => {
    const soldiers = await readData(SOLDIERS_FILE);
    
    // Валидация / Генерация данных (если body пустой, генерируем рандом)
    const newSoldier = {
        id: generateId(),
        name: req.body.name || `Soldier-${Math.floor(Math.random() * 1000)}`,
        rank: req.body.rank || Math.floor(Math.random() * 10) + 1, // 1-10
        isActive: req.body.isActive !== undefined ? req.body.isActive : true,
        enlistmentDate: req.body.enlistmentDate || new Date().toISOString(),
        skills: req.body.skills || ['shooting', 'running']
    };

    soldiers.push(newSoldier);
    await writeData(SOLDIERS_FILE, soldiers);
    
    res.status(201).json(newSoldier);
});

// 4. PUT /soldiers/:id
app.put('/soldiers/:id', async (req, res) => {
    let soldiers = await readData(SOLDIERS_FILE);
    const index = soldiers.findIndex(s => s.id === req.params.id);

    if (index !== -1) {
        // Полная замена данных, но id сохраняем
        const updatedSoldier = {
            id: req.params.id,
            name: req.body.name || soldiers[index].name,
            rank: req.body.rank || soldiers[index].rank,
            isActive: req.body.isActive !== undefined ? req.body.isActive : soldiers[index].isActive,
            enlistmentDate: req.body.enlistmentDate || soldiers[index].enlistmentDate,
            skills: req.body.skills || soldiers[index].skills
        };
        
        soldiers[index] = updatedSoldier;
        await writeData(SOLDIERS_FILE, soldiers);
        res.json(updatedSoldier);
    } else {
        res.status(404).json({ error: 'Soldier not found' });
    }
});

// 5. PATCH /soldiers/:id
app.patch('/soldiers/:id', async (req, res) => {
    let soldiers = await readData(SOLDIERS_FILE);
    const index = soldiers.findIndex(s => s.id === req.params.id);

    if (index !== -1) {
        // Частичное обновление
        const soldier = soldiers[index];
        // Обновляем только то, что пришло
        if (req.body.name) soldier.name = req.body.name;
        if (req.body.rank) soldier.rank = req.body.rank;
        if (req.body.isActive !== undefined) soldier.isActive = req.body.isActive;
        if (req.body.skills) soldier.skills = req.body.skills;
        
        // Пример неидемпотентности: добавляем текущую дату в историю обновлений (если бы она была)
        // или просто меняем ранг +1, если не передан
        if (!req.body.rank) soldier.rank += 1;

        soldiers[index] = soldier;
        await writeData(SOLDIERS_FILE, soldiers);
        res.json(soldier);
    } else {
        res.status(404).json({ error: 'Soldier not found' });
    }
});

// Удаление для полноты CRUD
app.delete('/soldiers/:id', async (req, res) => {
    let soldiers = await readData(SOLDIERS_FILE);
    const newSoldiers = soldiers.filter(s => s.id !== req.params.id);
    
    if (soldiers.length !== newSoldiers.length) {
        await writeData(SOLDIERS_FILE, newSoldiers);
        res.json({ message: 'Soldier deleted' });
    } else {
        res.status(404).json({ error: 'Soldier not found' });
    }
});


// --- РОУТЫ: ТЕХНИКА (Vehicles) ---
// Типы: model (string), serialNumber (number), isOperational (boolean), manufactureDate (Date), crewMembers (Array)

// 1. GET /vehicles
app.get('/vehicles', async (req, res) => {
    const vehicles = await readData(VEHICLES_FILE);
    res.json(vehicles);
});

// 2. GET /vehicles/:id
app.get('/vehicles/:id', async (req, res) => {
    const vehicles = await readData(VEHICLES_FILE);
    const vehicle = vehicles.find(v => v.id === req.params.id);
    if (vehicle) res.json(vehicle);
    else res.status(404).json({ error: 'Vehicle not found' });
});

// 3. POST /vehicles
app.post('/vehicles', async (req, res) => {
    const vehicles = await readData(VEHICLES_FILE);
    
    const newVehicle = {
        id: generateId(),
        model: req.body.model || 'T-90',
        serialNumber: req.body.serialNumber || Math.floor(Math.random() * 100000),
        isOperational: req.body.isOperational !== undefined ? req.body.isOperational : true,
        manufactureDate: req.body.manufactureDate || new Date('2020-01-01').toISOString(),
        crewMembers: req.body.crewMembers || ['Driver', 'Gunner']
    };

    vehicles.push(newVehicle);
    await writeData(VEHICLES_FILE, vehicles);
    res.status(201).json(newVehicle);
});

// 4. PUT /vehicles/:id
app.put('/vehicles/:id', async (req, res) => {
    const vehicles = await readData(VEHICLES_FILE);
    const index = vehicles.findIndex(v => v.id === req.params.id);

    if (index !== -1) {
        const updatedVehicle = { ...vehicles[index], ...req.body, id: req.params.id };
        vehicles[index] = updatedVehicle;
        await writeData(VEHICLES_FILE, vehicles);
        res.json(updatedVehicle);
    } else {
        res.status(404).json({ error: 'Vehicle not found' });
    }
});

// 5. PATCH /vehicles/:id
app.patch('/vehicles/:id', async (req, res) => {
    const vehicles = await readData(VEHICLES_FILE);
    const index = vehicles.findIndex(v => v.id === req.params.id);

    if (index !== -1) {
        const v = vehicles[index];
        Object.assign(v, req.body); // Мерджим изменения
        
        // Неидемпотентное действие: каждый патч уменьшает боезапас (фиктивный) или меняет статус
        if (v.serialNumber) v.serialNumber += 1;

        await writeData(VEHICLES_FILE, vehicles);
        res.json(v);
    } else {
        res.status(404).json({ error: 'Vehicle not found' });
    }
});


// Запуск
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Variant: Army`);
    console.log(`Endpoints: /soldiers, /vehicles`);
});
