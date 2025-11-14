#!/usr/bin/env node

var sys = require('sys'),
    http = require('http'),
    fs = require('fs'),
    url = require('url'),
    path = require('path'),
    events = require('events');

var DEFAULT_PORT = 8000;
var SAFE_ROOT = path.resolve(__dirname);

function main(argv) {
  new HttpServer({
    'GET': createServlet(StaticServlet),
    'HEAD': createServlet(StaticServlet)
  }).start(Number(argv[2]) || DEFAULT_PORT);
}

/**
 * Escapes HTML special characters to prevent XSS attacks
 * @param {string} value - The string to escape
 * @returns {string} The escaped string
 */
function escapeHtml(value) {
  return value.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Adds security headers to the response
 * @param {Object} headers - Existing headers object
 * @returns {Object} Headers with security headers added
 */
function addSecurityHeaders(headers) {
  headers = headers || {};

  // Content Security Policy - prevents XSS attacks
  headers['Content-Security-Policy'] = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ');

  // Prevent MIME type sniffing
  headers['X-Content-Type-Options'] = 'nosniff';

  // Prevent clickjacking attacks
  headers['X-Frame-Options'] = 'DENY';

  // Enable XSS filter in browsers
  headers['X-XSS-Protection'] = '1; mode=block';

  // Control referrer information
  headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';

  // Permissions Policy (formerly Feature Policy)
  headers['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()';

  return headers;
}

function createServlet(Class) {
  var servlet = new Class();
  return servlet.handleRequest.bind(servlet);
}

/**
 * An Http server implementation that uses a map of methods to decide
 * action routing.
 *
 * @param {Object} Map of method => Handler function
 */
function HttpServer(handlers) {
  this.handlers = handlers;
  this.server = http.createServer(this.handleRequest_.bind(this));
}

HttpServer.prototype.start = function(port) {
  this.port = port;
  this.server.listen(port);
  sys.puts('Http Server running at http://localhost:' + port + '/');
};

HttpServer.prototype.parseUrl_ = function(urlString) {
  var parsed = url.parse(urlString);
  parsed.pathname = url.resolve('/', parsed.pathname);
  return url.parse(url.format(parsed), true);
};

HttpServer.prototype.handleRequest_ = function(req, res) {
  var logEntry = req.method + ' ' + req.url;
  if (req.headers['user-agent']) {
    logEntry += ' ' + req.headers['user-agent'];
  }
  sys.puts(logEntry);
  req.url = this.parseUrl_(req.url);
  var handler = this.handlers[req.method];
  if (!handler) {
    res.writeHead(501);
    res.end();
  } else {
    handler.call(this, req, res);
  }
};

/**
 * Handles static content.
 */
function StaticServlet() {}

StaticServlet.MimeMap = {
  'txt': 'text/plain',
  'html': 'text/html',
  'css': 'text/css',
  'xml': 'application/xml',
  'json': 'application/json',
  'js': 'application/javascript',
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'gif': 'image/gif',
  'png': 'image/png'
};

StaticServlet.prototype.handleRequest = function(req, res) {
  var self = this;

  // Secure path handling to prevent path traversal attacks
  var requestedPath = decodeURIComponent(req.url.pathname);

  // Normalize the path to resolve .. and .
  var normalizedPath = path.normalize(requestedPath);

  // Create absolute path
  var absolutePath = path.join(SAFE_ROOT, normalizedPath);

  // Ensure the path is within SAFE_ROOT
  if (!absolutePath.startsWith(SAFE_ROOT)) {
    sys.puts('403 Forbidden: Path traversal attempt detected - ' + requestedPath);
    return self.sendForbidden_(req, res, requestedPath);
  }

  // Get the relative path for display
  var relativePath = path.relative(SAFE_ROOT, absolutePath);

  // Check if filename starts with . (hidden files)
  var parts = relativePath.split(path.sep);
  if (parts[parts.length-1].charAt(0) === '.') {
    return self.sendForbidden_(req, res, relativePath);
  }

  fs.stat(absolutePath, function(err, stat) {
    if (err)
      return self.sendMissing_(req, res, relativePath);
    if (stat.isDirectory())
      return self.sendDirectory_(req, res, absolutePath, relativePath);
    return self.sendFile_(req, res, absolutePath);
  });
}

StaticServlet.prototype.sendError_ = function(req, res, error) {
  var headers = addSecurityHeaders({
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.writeHead(500, headers);
  res.write('<!doctype html>\n');
  res.write('<title>Internal Server Error</title>\n');
  res.write('<h1>Internal Server Error</h1>');
  res.write('<pre>' + escapeHtml(sys.inspect(error)) + '</pre>');
  res.end();
  sys.puts('500 Internal Server Error');
  sys.puts(sys.inspect(error));
};

StaticServlet.prototype.sendMissing_ = function(req, res, filePath) {
  var displayPath = filePath.charAt(0) === '.' ? filePath.substring(1) : filePath;
  var headers = addSecurityHeaders({
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.writeHead(404, headers);
  res.write('<!doctype html>\n');
  res.write('<title>404 Not Found</title>\n');
  res.write('<h1>Not Found</h1>');
  res.write(
    '<p>The requested URL ' +
    escapeHtml(displayPath) +
    ' was not found on this server.</p>'
  );
  res.end();
  sys.puts('404 Not Found: ' + displayPath);
};

StaticServlet.prototype.sendForbidden_ = function(req, res, filePath) {
  var displayPath = filePath.charAt(0) === '.' ? filePath.substring(1) : filePath;
  var headers = addSecurityHeaders({
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.writeHead(403, headers);
  res.write('<!doctype html>\n');
  res.write('<title>403 Forbidden</title>\n');
  res.write('<h1>Forbidden</h1>');
  res.write(
    '<p>You do not have permission to access ' +
    escapeHtml(displayPath) + ' on this server.</p>'
  );
  res.end();
  sys.puts('403 Forbidden: ' + displayPath);
};

StaticServlet.prototype.sendRedirect_ = function(req, res, redirectUrl) {
  var headers = addSecurityHeaders({
    'Content-Type': 'text/html; charset=utf-8',
    'Location': redirectUrl
  });
  res.writeHead(301, headers);
  res.write('<!doctype html>\n');
  res.write('<title>301 Moved Permanently</title>\n');
  res.write('<h1>Moved Permanently</h1>');
  res.write(
    '<p>The document has moved <a href="' +
    escapeHtml(redirectUrl) +
    '">here</a>.</p>'
  );
  res.end();
  sys.puts('301 Moved Permanently: ' + redirectUrl);
};

StaticServlet.prototype.sendFile_ = function(req, res, filePath) {
  var self = this;
  var file = fs.createReadStream(filePath);
  var ext = path.extname(filePath).substring(1);
  var contentType = StaticServlet.MimeMap[ext] || 'text/plain';

  var headers = addSecurityHeaders({
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=3600'
  });

  res.writeHead(200, headers);

  if (req.method === 'HEAD') {
    res.end();
  } else {
    file.on('data', res.write.bind(res));
    file.on('close', function() {
      res.end();
    });
    file.on('error', function(error) {
      self.sendError_(req, res, error);
    });
  }
};

StaticServlet.prototype.sendDirectory_ = function(req, res, absolutePath, relativePath) {
  var self = this;
  if (!absolutePath.endsWith(path.sep)) {
    req.url.pathname += '/';
    var redirectUrl = url.format(url.parse(url.format(req.url)));
    return self.sendRedirect_(req, res, redirectUrl);
  }
  fs.readdir(absolutePath, function(err, files) {
    if (err)
      return self.sendError_(req, res, err);

    if (!files.length)
      return self.writeDirectoryIndex_(req, res, relativePath, []);

    var remaining = files.length;
    files.forEach(function(fileName, index) {
      fs.stat(path.join(absolutePath, fileName), function(err, stat) {
        if (err)
          return self.sendError_(req, res, err);
        if (stat.isDirectory()) {
          files[index] = fileName + '/';
        }
        if (!(--remaining))
          return self.writeDirectoryIndex_(req, res, relativePath, files);
      });
    });
  });
};

StaticServlet.prototype.writeDirectoryIndex_ = function(req, res, dirPath, files) {
  var displayPath = dirPath.charAt(0) === '.' ? dirPath.substring(1) : dirPath;
  var headers = addSecurityHeaders({
    'Content-Type': 'text/html; charset=utf-8'
  });
  res.writeHead(200, headers);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  res.write('<!doctype html>\n');
  res.write('<html lang="en">\n');
  res.write('<head>\n');
  res.write('<meta charset="utf-8">\n');
  res.write('<meta name="viewport" content="width=device-width, initial-scale=1.0">\n');
  res.write('<title>Index of ' + escapeHtml(displayPath) + '</title>\n');
  res.write('<style>\n');
  res.write('  body { font-family: sans-serif; margin: 2em; }\n');
  res.write('  ol { list-style-type: none; font-size: 1.2em; }\n');
  res.write('  a { color: #0066cc; text-decoration: none; }\n');
  res.write('  a:hover { text-decoration: underline; }\n');
  res.write('</style>\n');
  res.write('</head>\n');
  res.write('<body>\n');
  res.write('<h1>Index of ' + escapeHtml(displayPath) + '</h1>\n');
  res.write('<ol>\n');
  files.forEach(function(fileName) {
    if (fileName.charAt(0) !== '.') {
      res.write('<li><a href="' +
        escapeHtml(fileName) + '">' +
        escapeHtml(fileName) + '</a></li>\n');
    }
  });
  res.write('</ol>\n');
  res.write('</body>\n');
  res.write('</html>');
  res.end();
};

// Must be last,
main(process.argv);
