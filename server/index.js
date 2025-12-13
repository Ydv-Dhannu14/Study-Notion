// const express = require("express");
// const app = express();

// const userRoutes = require("./routes/User");
// const profileRoutes = require("./routes/Profile");
// const paymentRoutes = require("./routes/Payments");
// const courseRoutes = require("./routes/Course");

// const database = require("./config/database");
// const cookieParser = require("cookie-parser");
// const cors = require("cors");
// const { cloudinaryConnect } = require("./config/cloudinary");
// const fileUpload = require("express-fileupload");
// const dotenv = require("dotenv");

// dotenv.config();
// const PORT = process.env.PORT || 4000;

// //database connect
// database.connect();
// //middlewares
// app.use(express.json());
// app.use(cookieParser());
// app.use(
//   cors({
//     origin: "http://localhost:5173",
//     credentials: true,
//   })
// );

// app.use(
//   fileUpload({
//     useTempFiles: true,
//     tempFileDir: "/tmp",
//   })
// );
// //cloudinary connection
// cloudinaryConnect();

// //routes
// app.use("/api/v1/auth", userRoutes);
// app.use("/api/v1/profile", profileRoutes);
// app.use("/api/v1/course", courseRoutes);
// app.use("/api/v1/payment", paymentRoutes);

// //def route

// app.get("/", (req, res) => {
//   return res.json({
//     success: true,
//     message: "Your server is up and running....",
//   });
// });

// app.listen(PORT, () => {
//   console.log(`App is running at ${PORT}`);
// });








// index.js
require("dotenv").config(); // MUST come first
const express = require("express");
const app = express();

const userRoutes = require("./routes/User");
const profileRoutes = require("./routes/Profile");
const paymentRoutes = require("./routes/Payments");
const courseRoutes = require("./routes/Course");

const database = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { cloudinaryConnect } = require("./config/cloudinary");
const fileUpload = require("express-fileupload");

const PORT = process.env.PORT || 4000;

// --- quick env check (helps debug missing envs) ---
console.log("ENV CHECK -> MAIL_USER:", !!process.env.MAIL_USER, "JWT_SECRET:", !!process.env.JWT_SECRET, "MONGO:", !!process.env.MONGODB_URL);

// database connect (log errors)
// database.connect().catch((err) => {
//   console.error("Database connection failed:", err);
//   // decide if you want to exit or continue
//   // process.exit(1);
// });


// database connect (log errors)
try {
  database.connect();
} catch (err) {
  console.error("Database connection failed:", err);
}




// middlewares
app.use(express.json());
app.use(cookieParser());

// CORS: allow your dev frontend origins (adjust as needed)
const allowedOrigins = ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "https://vercel.com/dhananjay-yadavs-projects-290db1c7/study-notion"];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (curl/postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error("CORS not allowed from this origin"), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept", "X-Requested-With"]
}));

// allow preflight for all routes
app.options("*", cors());

// file upload
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: "/tmp",
}));

// // cloudinary connection
// cloudinaryConnect().catch(err => {
//   console.error("Cloudinary connection failed:", err);
// });


// cloudinary connection
try {
  cloudinaryConnect();
} catch (err) {
  console.error("Cloudinary connection failed:", err);
}




// ---- simple health checks ----
app.get("/_health", (req, res) => res.json({ ok: true, pid: process.pid, time: new Date().toISOString() }));
app.get("/", (req, res) => res.json({ success: true, message: "Your server is up and running...." }));

// routes (after CORS and parsing middleware)
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/payment", paymentRoutes);

// global error handler (development friendly)
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR ->", err && (err.stack || err.message || err));
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
});

app.listen(PORT, () => {
  console.log(`App is running at http://localhost:${PORT}`);
});







// // server/index.js
// require("dotenv").config(); // MUST come first
// const express = require("express");
// const cookieParser = require("cookie-parser");
// const cors = require("cors");
// const fileUpload = require("express-fileupload");

// const userRoutes = require("./routes/User");
// const profileRoutes = require("./routes/Profile");
// const paymentRoutes = require("./routes/Payments");
// const courseRoutes = require("./routes/Course");

// const database = require("./config/database");
// const { cloudinaryConnect } = require("./config/cloudinary");

// const PORT = process.env.PORT || 4000;

// const app = express();

// // --- quick env check (helps debug missing envs) ---
// console.log(
//   "ENV CHECK -> MAIL_USER:",
//   !!process.env.MAIL_USER,
//   "JWT_SECRET:",
//   !!process.env.JWT_SECRET,
//   "MONGO:",
//   !!process.env.MONGODB_URL,
//   "CLIENT_URL:",
//   !!process.env.CLIENT_URL
// );

// // Express built-in middleware
// app.use(express.json());
// app.use(cookieParser());

// // CORS: allow your dev frontend origins (adjust as needed)
// const allowedOrigins = new Set([
//   "http://localhost:5173",
//   "http://127.0.0.1:5173",
//   "http://localhost:3000",
//   // allow env override (e.g. http://localhost:3000 or a remote URL)
//   ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
// ]);

// const corsOptions = {
//   origin: (origin, callback) => {
//     // allow non-browser requests (curl, Postman) which have no origin
//     if (!origin) return callback(null, true);

//     if (allowedOrigins.has(origin)) return callback(null, true);

//     const msg = `CORS policy: No access from origin ${origin}`;
//     return callback(new Error(msg), false);
//   },
//   credentials: true,
//   methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization", "Accept", "X-Requested-With"],
// };

// // Register CORS and allow preflight using same options
// app.use(cors(corsOptions));
// app.options("*", cors(corsOptions)); // handle preflight for all routes

// // file upload
// app.use(
//   fileUpload({
//     useTempFiles: true,
//     tempFileDir: "/tmp",
//   })
// );

// // ---- simple health checks ----
// app.get("/_health", (req, res) =>
//   res.json({ ok: true, pid: process.pid, time: new Date().toISOString() })
// );
// app.get("/", (req, res) =>
//   res.json({ success: true, message: "Your server is up and running...." })
// );

// // routes (after CORS and parsing middleware)
// app.use("/api/v1/auth", userRoutes);
// app.use("/api/v1/profile", profileRoutes);
// app.use("/api/v1/course", courseRoutes);
// app.use("/api/v1/payment", paymentRoutes);

// // default 404 for unknown routes
// app.use((req, res, next) => {
//   res.status(404).json({ success: false, message: "Not Found" });
// });

// // global error handler (development friendly)
// app.use((err, req, res, next) => {
//   console.error("GLOBAL ERROR ->", err && (err.stack || err.message || err));
//   // if it's the CORS error thrown above, give a helpful message/not crash
//   const status = err && err.status ? err.status : 500;
//   res.status(status).json({
//     success: false,
//     message: err.message || "Internal Server Error",
//     stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
//   });
// });

// // start function ensures DB/cloudinary connect before listening
// async function start() {
//   try {
//     // connect to DB
//     await database.connect();
//     console.log("Database connected");

//     // connect cloudinary (if used)
//     await cloudinaryConnect();
//     console.log("Cloudinary connected (if configured)");

//     app.listen(PORT, () => {
//       console.log(`App is running at http://localhost:${PORT}`);
//     });
//   } catch (err) {
//     console.error("Startup failure:", err);
//     process.exit(1); // exit so the issue is visible and not hidden
//   }
// }

// start();
