const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { validateInput } = require('./lib/validate');
const { calculateSleepOptions } = require('./lib/calculator');
const { parseQuery, readBody, sendHtml, sendJson } = require('./lib/http-utils');
const { readHistory, saveCalculation, clearHistory } = require('./lib/storage');
const { page, form, resultPage, historyPage, about } = require('./lib/views');

const port = Number(process.env.PORT || 3000);
const styleFile = path.join(__dirname, 'public', 'style.css');

async function calculate(input) {
  const { ok, values, errors } = validateInput(input);

  if (!ok) {
    return { errors };
  }

  const checkedInput = {
    wakeUpTime: input.wakeUpTime.trim(),
    fallAsleepMinutes: values.fallAsleepMinutes
  };

  const result = { options: calculateSleepOptions(values) };
  const entry = await saveCalculation(checkedInput, result);

  return { entry };
}

const routes = {
  '/': {
    GET: async (req, res) => sendHtml(res, 200, await form())
  },

  '/style.css': {
    GET: async (req, res) => {
      const css = await fs.readFile(styleFile, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
      res.end(css);
    }
  },

  '/about': {
    GET: async (req, res) => sendHtml(res, 200, await about())
  },

  '/calculate': {
    POST: async (req, res) => {
      const input = await readBody(req);

      if (input === null) {
        res.setHeader('Connection', 'close');
        return sendHtml(res, 413, await page('Form data is too large', ''));
      }

      const { entry, errors } = await calculate(input);

      if (errors) {
        return sendHtml(res, 400, await form(input, errors));
      }

      return sendHtml(res, 200, await resultPage(entry));
    }
  },

  '/api/calculate': {
    GET: async (req, res, url) => {
      const { entry, errors } = await calculate(parseQuery(url.searchParams));

      if (errors) {
        return sendJson(res, 400, { error: 'ValidationError', details: errors });
      }

      return sendJson(res, 200, {
        input: entry.input,
        result: entry.result,
        calculatedAt: entry.createdAt
      });
    }
  },

  '/history': {
    GET: async (req, res) => {
      const history = await readHistory();
      const latest = history.slice(-10).reverse();
      return sendHtml(res, 200, await historyPage(latest));
    }
  },

  '/api/history': {
    GET: async (req, res, url) => {
      const rawLimit = url.searchParams.get('limit') ?? '20';
      const limit = Number(rawLimit);

      if (!/^[0-9]+$/.test(rawLimit) || limit < 1 || limit > 100) {
        return sendJson(res, 400, {
          error: 'Limit must be a whole number from 1 to 100.'
        });
      }

      const history = await readHistory();
      return sendJson(res, 200, history.slice(-limit).reverse());
    },

    DELETE: async (req, res) => {
      await clearHistory();
      res.writeHead(204);
      res.end();
    }
  }
};

async function sendError(res, pathname, status, message) {
  if (pathname.startsWith('/api/')) {
    return sendJson(res, status, { error: message });
  }

  return sendHtml(res, status, await page(message, '<a href="/">Home</a>'));
}

const server = http.createServer(async (req, res) => {
  const startTime = performance.now();
  let pathname = '/';

  res.on('finish', () => {
    const duration = (performance.now() - startTime).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${pathname} ${res.statusCode} ${duration}ms`);
  });

  try {
    const url = new URL(req.url, 'http://localhost');
    pathname = url.pathname;
    const methods = routes[pathname];

    if (!methods) {
      return await sendError(res, pathname, 404, 'Page not found');
    }

    if (!Object.hasOwn(methods, req.method)) {
      res.setHeader('Allow', Object.keys(methods).join(', '));
      return await sendError(res, pathname, 405, 'Method not allowed');
    }

    return await methods[req.method](req, res, url);
  } catch (error) {
    console.error(error);

    if (!res.headersSent) {
      if (pathname.startsWith('/api/')) {
        return sendJson(res, 500, { error: 'Internal server error' });
      }

      return sendHtml(res, 500, '<h1>Internal server error</h1>');
    }

    res.end();
  }
});

server.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});