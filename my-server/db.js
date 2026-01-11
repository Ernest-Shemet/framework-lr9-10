const fs = require('fs/promises');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

// Убедимся, что папка существует
async function ensureDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR);
    }
}

async function readData(filename) {
    await ensureDir();
    const filePath = path.join(DATA_DIR, filename);
    try {
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // Если файла нет, вернем пустой массив и создадим файл
        if (error.code === 'ENOENT') {
            await writeData(filename, []);
            return [];
        }
        throw error;
    }
}

async function writeData(filename, data) {
    await ensureDir();
    const filePath = path.join(DATA_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

module.exports = { readData, writeData };
