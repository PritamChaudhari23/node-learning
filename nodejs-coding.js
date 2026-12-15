// NODE.JS – REVISED PRACTICE FILE
// 14 consolidated exercises

const fs = require("fs");
const fsp = require("fs/promises");
const http = require("http");
const https = require("https");
const net = require("net");
const path = require("path");
const { URL } = require("url");
const EventEmitter = require("events");
const nodemailer = require("nodemailer");

// -----------------------------------------------------------------------------------------------------------------------------
// 2.Create a basic HTTP server in Node.js that responds with "Hello World" when accessed.
// 14.Write a Node.js script that serves a file over HTTP (e.g., an HTML file or image).
// 25.Build a small HTTP server that serves dynamic content based on the URL path (e.g., "/home", "/about").

function createHttpServer() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === "/home") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      return res.end("Welcome to Home Page");
    }

    if (url.pathname === "/about") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      return res.end("This is the About Page");
    }

    if (url.pathname === "/") {
      const filePath = path.join(__dirname, "index.html");

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          return res.end("File not found");
        }

        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(data);
      });

      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Page not found");
  });

  server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
  });
}

// -----------------------------------------------------------------------------------------------------------------------------
// 16.Create a simple REST API with GET, POST, PUT, and DELETE methods using Node.js’ HTTP module.
// 22.Create a program that parses a URL and extracts its components (e.g., protocol, hostname, path).

let dataStore = [
  { id: "1", name: "Alice" },
  { id: "2", name: "Bob" },
];

function createRestApiServer() {
  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const method = req.method;
    const id = parsedUrl.searchParams.get("id");

    res.setHeader("Content-Type", "application/json");

    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        if (method === "GET") {
          res.writeHead(200);
          return res.end(JSON.stringify(dataStore));
        }

        if (method === "POST") {
          const newItem = JSON.parse(body);
          dataStore.push(newItem);

          res.writeHead(201);
          return res.end(JSON.stringify(newItem));
        }

        if (method === "PUT") {
          const updatedItem = JSON.parse(body);

          const index = dataStore.findIndex((item) => item.id === id);

          if (index === -1) {
            res.writeHead(404);
            return res.end(JSON.stringify({ error: "Item not found" }));
          }

          dataStore[index] = updatedItem;

          res.writeHead(200);
          return res.end(JSON.stringify(updatedItem));
        }

        if (method === "DELETE") {
          const initialLength = dataStore.length;

          dataStore = dataStore.filter((item) => item.id !== id);

          if (dataStore.length === initialLength) {
            res.writeHead(404);
            return res.end(JSON.stringify({ error: "Item not found" }));
          }

          res.writeHead(200);
          return res.end(JSON.stringify({ message: "Item deleted" }));
        }

        res.writeHead(405);
        res.end(JSON.stringify({ error: "Method not allowed" }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid request body" }));
      }
    });
  });

  server.listen(3001, () => {
    console.log("REST API running at http://localhost:3001");
  });
}

// -----------------------------------------------------------------------------------------------------------------------------
// 3.Build a Node.js program that fetches data from a public API (e.g., JSONPlaceholder) and logs the result.
// 12.Implement a Node.js program that fetches and processes JSON data, transforming it into a specific structure.
// 21.Write a script that tracks the response time of an HTTP request.
// Requires Node.js 18+

async function fetchAndProcessData() {
  const apiUrl = "https://jsonplaceholder.typicode.com/posts";

  const startTime = Date.now();

  try {
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const jsonData = await response.json();

    const transformedData = jsonData.map((post) => ({
      postId: post.id,
      title: post.title,
      body: post.body.substring(0, 100),
    }));

    console.log("Transformed Data:", transformedData);
    console.log(`Response Time: ${Date.now() - startTime}ms`);
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

// -----------------------------------------------------------------------------------------------------------------------------
// 1.Create a Node.js script that reads a file from the filesystem and logs its content to the console.
// 5.Create a script to write an array of objects into a JSON file.
// 9.Build a script that takes an input file, converts its content to uppercase, and saves it to another file.
// 26.Create a program that reads data from a file, processes it, and then writes the result back to another file.

async function processFile() {
  const inputPath = path.join(__dirname, "input.json");
  const outputPath = path.join(__dirname, "output.json");

  try {
    // Read file
    const fileContent = await fsp.readFile(inputPath, "utf8");
    const data = JSON.parse(fileContent);

    console.log("Original Data:", data);

    // Process data
    const processedData = data.map((item) => ({
      ...item,
      name: item.name.toUpperCase(),
    }));

    // Write processed data
    await fsp.writeFile(outputPath, JSON.stringify(processedData, null, 2));

    // Append a log message
    await fsp.appendFile(
      path.join(__dirname, "log.txt"),
      `File processed at ${new Date().toISOString()}\n`,
    );

    console.log("File processed successfully");
  } catch (error) {
    console.error("File operation failed:", error);
  }
}

// -----------------------------------------------------------------------------------------------------------------------------
// 7.Create a Node.js script that asynchronously reads files in a directory and prints out the file names.
// 13.Create a Node.js function to handle a recursive directory listing (print nested folders and files).
// 20.Implement a Node.js script to check if a file or directory exists.
// 29.Write a program that calculates and logs the total size of all files in a directory recursively.

async function inspectDirectory(dirPath) {
  let totalSize = 0;

  async function traverse(currentPath) {
    const entries = await fsp.readdir(currentPath, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        console.log("Directory:", fullPath);
        await traverse(fullPath);
      } else {
        const stats = await fsp.stat(fullPath);

        console.log("File:", fullPath);
        totalSize += stats.size;
      }
    }
  }

  try {
    await fsp.access(dirPath);
    console.log("Directory exists:", dirPath);

    await traverse(dirPath);

    console.log("Total file size:", totalSize, "bytes");
  } catch (error) {
    console.error("Directory operation failed:", error);
  }
}

// -----------------------------------------------------------------------------------------------------------------------------
// 19.Create a Node.js program that reads a large file in chunks to prevent memory overload.

function readLargeFile() {
  const stream = fs.createReadStream("largefile.txt", {
    encoding: "utf8",
    highWaterMark: 1024,
  });

  stream.on("data", (chunk) => {
    console.log("Reading chunk:", chunk);
  });

  stream.on("end", () => {
    console.log("Finished reading file");
  });

  stream.on("error", (error) => {
    console.error("Error reading file:", error);
  });
}

// -----------------------------------------------------------------------------------------------------------------------------
// 11.Create a file watcher in Node.js that watches for file changes in a directory and logs changes to the console.

function watchDirectory() {
  const directoryPath = path.join(__dirname, "data");

  fs.watch(directoryPath, (eventType, filename) => {
    if (filename) {
      console.log(`${filename} changed. Event: ${eventType}`);
    } else {
      console.log("A change occurred in the directory");
    }
  });
}

// -----------------------------------------------------------------------------------------------------------------------------
// 8.Build a Node.js script to create a basic TCP server that listens on a port and prints incoming messages.

function createTcpServer() {
  const server = net.createServer((socket) => {
    console.log("Client connected");

    socket.on("data", (data) => {
      console.log("Received:", data.toString());
      socket.write("Message received");
    });

    socket.on("end", () => {
      console.log("Client disconnected");
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  server.listen(4000, () => {
    console.log("TCP server running on port 4000");
  });
}

// -----------------------------------------------------------------------------------------------------------------------------
// 4.Create a Node.js program that takes command-line arguments and logs them to the console.
// 10.Create a Node.js program that implements a simple calculator supporting addition, subtraction, multiplication, and division from user input.
// Example: node app.js add 10 20

function calculator() {
  const [operation, num1, num2] = process.argv.slice(2);

  const number1 = Number(num1);
  const number2 = Number(num2);

  if (!Number.isFinite(number1) || !Number.isFinite(number2)) {
    console.error("Invalid numbers");
    return;
  }

  let result;

  switch (operation) {
    case "add":
      result = number1 + number2;
      break;

    case "subtract":
      result = number1 - number2;
      break;

    case "multiply":
      result = number1 * number2;
      break;

    case "divide":
      if (number2 === 0) {
        console.error("Cannot divide by zero");
        return;
      }
      result = number1 / number2;
      break;

    default:
      console.error("Invalid operation");
      return;
  }

  console.log("Result:", result);
}

// -----------------------------------------------------------------------------------------------------------------------------
// 6.Implement a simple logging system in Node.js that logs messages to a file with timestamps.

async function logMessage(message) {
  const filePath = path.join(__dirname, "application.log");

  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;

  try {
    await fsp.appendFile(filePath, logEntry);
    console.log("Log saved successfully");
  } catch (error) {
    console.error("Error writing log:", error);
  }
}

// -----------------------------------------------------------------------------------------------------------------------------
// 17.Create a Node.js script that uploads a file to a remote server using the `http` module or a package like `axios`.
// 24.Write a Node.js program to create a server that handles file uploads.
// Run server first, then run uploadFile()

// Server: receives and saves an uploaded file
function createUploadServer() {
  const uploadDirectory = path.join(__dirname, "uploads");

  fs.mkdirSync(uploadDirectory, { recursive: true });

  const server = http.createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/upload") {
      res.writeHead(404);
      return res.end("Route not found");
    }

    const filePath = path.join(uploadDirectory, "uploaded-file.txt");
    const writeStream = fs.createWriteStream(filePath);

    req.pipe(writeStream);

    writeStream.on("finish", () => {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("File uploaded successfully");
    });

    writeStream.on("error", (error) => {
      console.error("Upload error:", error);
      res.writeHead(500);
      res.end("Upload failed");
    });
  });

  server.listen(3002, () => {
    console.log("Upload server running on port 3002");
  });
}

// Client: sends a file to the server
function uploadFile() {
  const filePath = path.join(__dirname, "sample.txt");

  const options = {
    hostname: "localhost",
    port: 3002,
    path: "/upload",
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
    },
  };

  const request = http.request(options, (response) => {
    response.on("data", (chunk) => {
      console.log(chunk.toString());
    });
  });

  request.on("error", (error) => {
    console.error("Upload failed:", error);
  });

  fs.createReadStream(filePath).pipe(request);
}

// -----------------------------------------------------------------------------------------------------------------------------
// 23.Build a Node.js script that sends an email using the `nodemailer` package.
// Requires: npm install nodemailer

async function sendEmail() {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "your-email@gmail.com",
      pass: "your-app-password",
    },
  });

  const mailOptions = {
    from: "your-email@gmail.com",
    to: "recipient@example.com",
    subject: "Test Email",
    text: "This is a test email from Node.js.",
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log("Email sent:", result.messageId);
  } catch (error) {
    console.error("Email sending failed:", error);
  }
}

// -----------------------------------------------------------------------------------------------------------------------------
// 27.Write a Node.js function that implements a basic promise-based delay or sleep function.

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function runWithDelay() {
  console.log("Starting...");

  await delay(2000);

  console.log("Executed after 2 seconds");
}

// -----------------------------------------------------------------------------------------------------------------------------
// 28.Create a Node.js script to implement a custom EventEmitter and handle custom events.

class MyEmitter extends EventEmitter {}

const myEmitter = new MyEmitter();

myEmitter.on("userCreated", (user) => {
  console.log("New user created:", user);
});

myEmitter.emit("userCreated", {
  id: 1,
  name: "Alice",
});

// ============================================================
// QUICK MODULE REFERENCE
// ============================================================
//
// File System:
// fs.readFile(), fs.writeFile(), fs.appendFile()
// fs.readdir(), fs.stat(), fs.access()
// fs.createReadStream(), fs.createWriteStream(), fs.watch()
//
// HTTP:
// http.createServer(), http.request(), http.get()
//
// HTTPS:
// https.get()
//
// Path:
// path.join(), path.resolve()
//
// Process:
// process.argv, process.env
//
// Network:
// net.createServer()
//
// URL:
// URL, URLSearchParams
//
// Events:
// EventEmitter, .on(), .emit()
//
// Other Packages:
// nodemailer
//
// ============================================================
