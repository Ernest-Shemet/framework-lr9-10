const http = require('http');

class Application {
    constructor() {
        this.middlewares = [];
        this.routes = {
            GET: [],
            POST: [],
            PUT: [],
            PATCH: [],
            DELETE: []
        };
    }

    // Регистрация middleware
    use(handler) {
        this.middlewares.push(handler);
    }

    // Регистрация маршрутов
    get(path, handler) { this.routes.GET.push({ path, handler }); }
    post(path, handler) { this.routes.POST.push({ path, handler }); }
    put(path, handler) { this.routes.PUT.push({ path, handler }); }
    patch(path, handler) { this.routes.PATCH.push({ path, handler }); }
    delete(path, handler) { this.routes.DELETE.push({ path, handler }); }

    // Запуск сервера
    listen(port, callback) {
        const server = http.createServer((req, res) => {
            this._handleRequest(req, res);
        });
        server.listen(port, callback);
    }

    // Внутренняя логика обработки
    async _handleRequest(req, res) {
        // 1. Расширяем req и res
        this._extendResponse(res);
        await this._extendRequest(req);

        // 2. Поиск маршрута
        const route = this._findRoute(req.method, req.url);
        
        // Добавляем req.params, если маршрут найден
        if (route) {
            req.params = route.params;
        } else {
            req.params = {};
        }

        // 3. Запуск цепочки middleware + handler
        const queue = [...this.middlewares];
        if (route) {
            queue.push(route.handler);
        }

        this._runMiddlewares(req, res, queue);
    }

    _extendResponse(res) {
        res.send = (data) => {
            res.end(data);
        };
        res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
        };
        res.status = (code) => {
            res.statusCode = code;
            return res;
        };
    }

    async _extendRequest(req) {
        // Парсинг URL и Query
        const urlObj = new URL(req.url, `http://${req.headers.host}`);
        req.query = Object.fromEntries(urlObj.searchParams);
        req.pathname = urlObj.pathname; // Чистый путь без query

        // Аналог body-parser
        req.body = await new Promise((resolve, reject) => {
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
                try {
                    resolve(body ? JSON.parse(body) : {});
                } catch (e) {
                    resolve({}); // Если не JSON или пусто
                }
            });
            req.on('error', (err) => reject(err));
        });
    }

    _findRoute(method, url) {
        const routes = this.routes[method];
        if (!routes) return null;

        const requestPath = new URL(url, `http://dummy.com`).pathname;

        for (const route of routes) {
            // Простая логика параметров: /users/:id
            const routeParts = route.path.split('/');
            const reqParts = requestPath.split('/');

            if (routeParts.length !== reqParts.length) continue;

            let params = {};
            let match = true;

            for (let i = 0; i < routeParts.length; i++) {
                if (routeParts[i].startsWith(':')) {
                    const paramName = routeParts[i].slice(1);
                    params[paramName] = reqParts[i];
                } else if (routeParts[i] !== reqParts[i]) {
                    match = false;
                    break;
                }
            }

            if (match) {
                return { handler: route.handler, params };
            }
        }
        return null;
    }

    _runMiddlewares(req, res, queue) {
        let index = 0;

        const next = () => {
            if (index >= queue.length) {
                // Если middleware кончились, а ответ не отправлен, значит 404
                if (!res.writableEnded) {
                    res.status(404).json({ error: 'Route not found' });
                }
                return;
            }
            const fn = queue[index++];
            try {
                fn(req, res, next);
            } catch (error) {
                // Обработчик ошибок
                console.error(error);
                res.status(500).json({ error: 'Internal Server Error', details: error.message });
            }
        };

        next();
    }
}

module.exports = Application;
