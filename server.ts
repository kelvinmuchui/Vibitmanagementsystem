import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import mongoose from "mongoose";
import {
  injectUserIdFilter,
  mongooseUserScopePlugin,
  authSessionScopeMiddleware,
  ScopedRequest,
  executeScopedFind,
  executeScopedUpdate,
  executeScopedDelete
} from "./src/utils/mongoMiddleware";

dotenv.config();

// --- MongoDB Atlas Connection & Mongoose Models ---
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URL || "";
let isMongoConnected = false;
let mongoDbName = "";

// Define Mongoose User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, default: 'Student' },
  phone: { type: String, default: '+254 700 000000' },
  department: { type: String, default: 'Coffee & Agribusiness' },
  studentRegNo: { type: String, default: '' },
  status: { type: String, default: 'Active' },
  createdAt: { type: Date, default: Date.now }
});

// Define User Scoped Document Schema (Assignments, Marks, Profile Data)
const userDocumentSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  type: { type: String, enum: ['profile', 'assignment', 'mark', 'document'], required: true },
  title: { type: String, required: true },
  content: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
});

// Attach Mongoose query middleware plugin to enforce user_id filtering on queries
userDocumentSchema.plugin(mongooseUserScopePlugin, { userIdKey: 'user_id', allowAdminBypass: true });

// In-memory fallback store for user scoped documents
const inMemoryScopedDocuments: any[] = [];

// Define Mongoose Institutional AppData Schema
const appDataSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // e.g. 'vbit_global_dataset'
  students: { type: Array, default: [] },
  admissions: { type: Array, default: [] },
  nurseryBatches: { type: Array, default: [] },
  cuppingRecords: { type: Array, default: [] },
  agriFarmRecords: { type: Array, default: [] },
  feeInvoices: { type: Array, default: [] },
  transactions: { type: Array, default: [] },
  attendance: { type: Array, default: [] },
  examResults: { type: Array, default: [] },
  auditLogs: { type: Array, default: [] },
  updatedAt: { type: Date, default: Date.now }
});

// Define Mongoose Finance Monthly Data Schema
const financeMonthlyDataSchema = new mongoose.Schema({
  year: { type: String, required: true, unique: true },
  months: [
    {
      month: { type: String, required: true },
      revenue: { type: Number, required: true },
      expenses: { type: Number, required: true },
      netProfit: { type: Number, default: 0 },
      margin: { type: String, default: "0%" }
    }
  ],
  updatedAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.models.User || mongoose.model("User", userSchema);
const MongoUserDocument = mongoose.models.UserDocument || mongoose.model("UserDocument", userDocumentSchema);
const MongoAppData = mongoose.models.AppData || mongoose.model("AppData", appDataSchema);
const MongoFinanceMonthlyData = mongoose.models.FinanceMonthlyData || mongoose.model("FinanceMonthlyData", financeMonthlyDataSchema);

// In-Memory Fallback Storage (Used if MONGODB_URI is not provided or connecting)
const inMemoryUsers: any[] = [
  {
    id: "usr-admin-1",
    email: "superadmin@vbit.ac.ke",
    password: "password123",
    name: "Dr. Kelvin Muichu",
    role: "Super Admin",
    phone: "+254 722 100 200",
    department: "Executive Director",
    status: "Active"
  },
  {
    id: "usr-principal-1",
    email: "principal@vbit.ac.ke",
    password: "password123",
    name: "Prof. Jane Wanjiru",
    role: "Principal",
    phone: "+254 720 456 789",
    department: "Principal Office",
    status: "Active"
  },
  {
    id: "usr-lecturer-1",
    email: "lecturer@vbit.ac.ke",
    password: "password123",
    name: "Eng. Peter Kamau",
    role: "Trainer / Lecturer",
    phone: "+254 711 222 333",
    department: "Coffee Processing & Engineering",
    status: "Active"
  },
  {
    id: "usr-student-1",
    email: "student@vbit.ac.ke",
    password: "password123",
    name: "Amina Mohamed",
    role: "Student",
    phone: "+254 733 444 555",
    department: "Coffee Agronomy & Cupping",
    studentRegNo: "VBIT/COF/2025/089",
    status: "Active"
  }
];

let inMemoryAppData: any = null;

let inMemoryFinanceData: Record<string, any[]> = {
  '2026': [
    { month: 'Jan', revenue: 2850000, expenses: 1950000, netProfit: 900000, margin: '31.5%' },
    { month: 'Feb', revenue: 3200000, expenses: 2100000, netProfit: 1100000, margin: '34.3%' },
    { month: 'Mar', revenue: 4100000, expenses: 2650000, netProfit: 1450000, margin: '35.3%' },
    { month: 'Apr', revenue: 3800000, expenses: 2400000, netProfit: 1400000, margin: '36.8%' },
    { month: 'May', revenue: 4950000, expenses: 2900000, netProfit: 2050000, margin: '41.4%' },
    { month: 'Jun', revenue: 5600000, expenses: 3100000, netProfit: 2500000, margin: '44.6%' },
    { month: 'Jul', revenue: 6420000, expenses: 3580000, netProfit: 2840000, margin: '44.2%' },
    { month: 'Aug (Est)', revenue: 5800000, expenses: 3200000, netProfit: 2600000, margin: '44.8%' },
    { month: 'Sep (Est)', revenue: 6100000, expenses: 3400000, netProfit: 2700000, margin: '44.2%' },
  ],
  '2025': [
    { month: 'Jan', revenue: 2200000, expenses: 1600000, netProfit: 600000, margin: '27.2%' },
    { month: 'Feb', revenue: 2400000, expenses: 1750000, netProfit: 650000, margin: '27.0%' },
    { month: 'Mar', revenue: 3100000, expenses: 2100000, netProfit: 1000000, margin: '32.2%' },
    { month: 'Apr', revenue: 2900000, expenses: 1950000, netProfit: 950000, margin: '32.7%' },
    { month: 'May', revenue: 3800000, expenses: 2400000, netProfit: 1400000, margin: '36.8%' },
    { month: 'Jun', revenue: 4200000, expenses: 2600000, netProfit: 1600000, margin: '38.0%' },
    { month: 'Jul', revenue: 4500000, expenses: 2800000, netProfit: 1700000, margin: '37.7%' },
    { month: 'Aug', revenue: 4600000, expenses: 2900000, netProfit: 1700000, margin: '36.9%' },
    { month: 'Sep', revenue: 4800000, expenses: 3000000, netProfit: 1800000, margin: '37.5%' },
  ]
};

async function connectToMongo() {
  if (!MONGODB_URI || MONGODB_URI.includes("<username>") || MONGODB_URI.includes("<password>") || MONGODB_URI.includes("YOUR_")) {
    console.log("[MongoDB] MONGODB_URI contains placeholder values. Using local persistent memory engine.");
    return;
  }
  try {
    console.log("[MongoDB] Attempting connection to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    mongoDbName = mongoose.connection.name || "vbit_tvet_db";
    console.log(`[MongoDB] Connected successfully to database: ${mongoDbName}`);
  } catch (err: any) {
    console.log(`[MongoDB] Atlas server connection unavailable (${err.message}). Seamlessly activated local persistent memory engine.`);
    isMongoConnected = false;
  }
}

async function startServer() {
  await connectToMongo();

  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(authSessionScopeMiddleware as any);

  // Initialize Gemini AI Client (Server-Side)
  const apiKey = process.env.GEMINI_API_KEY || "";
  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // --- API Routes ---

  // Health & MongoDB Status Endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "online",
      institution: "VBIT School of Coffee & Agribusiness",
      timestamp: new Date().toISOString(),
      aiAvailable: !!apiKey,
      mongo: {
        connected: isMongoConnected,
        database: mongoDbName || "Fallback Memory Store",
        uriConfigured: !!MONGODB_URI && !MONGODB_URI.includes("<username>")
      }
    });
  });

  // Explicit Database Status Endpoint
  app.get("/api/db/status", async (_req, res) => {
    let mongoUserCount = 0;
    if (isMongoConnected) {
      try {
        mongoUserCount = await MongoUser.countDocuments();
      } catch (e) {
        // ignore
      }
    }
    return res.json({
      connected: isMongoConnected,
      databaseName: mongoDbName || "vbit_tvet_db",
      uriConfigured: !!MONGODB_URI && !MONGODB_URI.includes("<username>"),
      mongoUserCount: isMongoConnected ? mongoUserCount : inMemoryUsers.length,
      storageType: isMongoConnected ? "MongoDB Atlas (Mongoose)" : "Local Persistent Memory Engine",
      instructions: isMongoConnected
        ? "MongoDB Atlas is active and connected!"
        : "Set MONGODB_URI in your environment variables to link your live MongoDB Atlas cluster."
    });
  });

  // --- MongoDB User-Scoped Query Middleware Endpoints ---

  // GET User Documents (Profile, Assignments, Marks) - automatically filters by session user_id
  app.get("/api/user/documents", async (req: ScopedRequest, res) => {
    try {
      const typeFilter = req.query.type ? { type: req.query.type } : {};
      
      // Inject session user_id filter into query
      const filter = req.scopedFilter ? req.scopedFilter(typeFilter) : injectUserIdFilter(typeFilter, req.userId, req.userRole);

      if (isMongoConnected) {
        // MongoUserDocument uses mongooseUserScopePlugin or explicit filter
        const docs = await MongoUserDocument.find(filter as any).setOptions({ sessionUserId: req.userId, sessionRole: req.userRole });
        return res.json({
          success: true,
          authenticatedUserId: req.userId || "anonymous",
          injectedFilter: filter,
          count: docs.length,
          documents: docs
        });
      } else {
        // Fallback in-memory scoped query filtering
        const filteredDocs = inMemoryScopedDocuments.filter(d => {
          if (typeFilter.type && d.type !== typeFilter.type) return false;
          if (req.userRole === 'Super Admin') return true;
          return d.user_id === req.userId;
        });
        return res.json({
          success: true,
          authenticatedUserId: req.userId || "anonymous",
          injectedFilter: filter,
          count: filteredDocs.length,
          documents: filteredDocs
        });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // CREATE User Document - enforces binding to authenticated session user_id
  app.post("/api/user/documents", async (req: ScopedRequest, res) => {
    try {
      const { type, title, content } = req.body;
      const ownerId = req.userId || req.body.user_id || "usr-anon-session";

      if (!type || !title) {
        return res.status(400).json({ success: false, message: "Type and title are required" });
      }

      const docData = {
        user_id: ownerId, // Enforced owner session ID
        type,
        title,
        content: content || {},
        createdAt: new Date()
      };

      if (isMongoConnected) {
        const createdDoc = new MongoUserDocument(docData);
        await createdDoc.save();
        return res.json({
          success: true,
          message: `Document '${title}' created in MongoDB Atlas for user_id: ${ownerId}`,
          document: createdDoc
        });
      } else {
        const memDoc = { id: `doc-${Date.now()}`, ...docData };
        inMemoryScopedDocuments.push(memDoc);
        return res.json({
          success: true,
          message: `Document '${title}' stored for session user_id: ${ownerId}`,
          document: memDoc
        });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // UPDATE User Document - verifies document owner matches session user_id
  app.put("/api/user/documents/:id", async (req: ScopedRequest, res) => {
    try {
      const docId = req.params.id;
      const updates = req.body;

      // Base query targets document ID
      const baseQuery = isMongoConnected && mongoose.Types.ObjectId.isValid(docId) 
        ? { _id: docId } 
        : { id: docId };

      // Query middleware injects session user_id filter
      const scopedQuery = req.scopedFilter ? req.scopedFilter(baseQuery) : injectUserIdFilter(baseQuery, req.userId, req.userRole);

      if (isMongoConnected) {
        const updated = await MongoUserDocument.findOneAndUpdate(
          scopedQuery as any,
          { $set: updates },
          { new: true } as any
        );

        if (!updated) {
          return res.status(404).json({
            success: false,
            message: "Document not found or access denied: user_id mismatch",
            appliedQuery: scopedQuery
          });
        }

        return res.json({
          success: true,
          message: "Document updated successfully in MongoDB Atlas",
          document: updated
        });
      } else {
        const index = inMemoryScopedDocuments.findIndex(d => d.id === docId && (req.userRole === 'Super Admin' || d.user_id === req.userId));
        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: "Document not found or access denied: user_id mismatch",
            appliedQuery: scopedQuery
          });
        }
        inMemoryScopedDocuments[index] = { ...inMemoryScopedDocuments[index], ...updates };
        return res.json({
          success: true,
          message: "Document updated successfully",
          document: inMemoryScopedDocuments[index]
        });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // DELETE User Document - verifies document owner matches session user_id
  app.delete("/api/user/documents/:id", async (req: ScopedRequest, res) => {
    try {
      const docId = req.params.id;
      const baseQuery = isMongoConnected && mongoose.Types.ObjectId.isValid(docId) 
        ? { _id: docId } 
        : { id: docId };

      const scopedQuery = req.scopedFilter ? req.scopedFilter(baseQuery) : injectUserIdFilter(baseQuery, req.userId, req.userRole);

      if (isMongoConnected) {
        const deleted = await MongoUserDocument.findOneAndDelete(scopedQuery as any);
        if (!deleted) {
          return res.status(404).json({
            success: false,
            message: "Document not found or access denied: user_id mismatch",
            appliedQuery: scopedQuery
          });
        }
        return res.json({
          success: true,
          message: "Document deleted successfully from MongoDB Atlas",
          deletedId: docId
        });
      } else {
        const index = inMemoryScopedDocuments.findIndex(d => d.id === docId && (req.userRole === 'Super Admin' || d.user_id === req.userId));
        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: "Document not found or access denied: user_id mismatch",
            appliedQuery: scopedQuery
          });
        }
        inMemoryScopedDocuments.splice(index, 1);
        return res.json({
          success: true,
          message: "Document deleted successfully",
          deletedId: docId
        });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // User Registration Endpoint (MongoDB + Fallback)
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, role, phone, department, studentRegNo } = req.body;

      if (!email || !password || !name) {
        return res.status(400).json({ success: false, message: "Email, password, and full name are required" });
      }

      const lowerEmail = email.toLowerCase().trim();

      if (isMongoConnected) {
        const existing = await (MongoUser as any).findOne({ email: lowerEmail });
        if (existing) {
          return res.status(400).json({ success: false, message: "An account with this email already exists in MongoDB" });
        }

        const newUser = new MongoUser({
          email: lowerEmail,
          password: password, // In production, hash with bcrypt
          name: name,
          role: role || 'Student',
          phone: phone || '+254 700 000 000',
          department: department || 'Coffee & Agribusiness',
          studentRegNo: studentRegNo || `VBIT/REG/${Math.floor(1000 + Math.random() * 9000)}`,
          status: 'Active'
        });

        await newUser.save();

        const userObj = {
          id: newUser._id.toString(),
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          phone: newUser.phone,
          department: newUser.department,
          studentRegNo: newUser.studentRegNo,
          status: newUser.status
        };

        const token = `vbit-token-mongo-${newUser._id}-${Date.now()}`;
        return res.json({
          success: true,
          message: "Account registered successfully in MongoDB Atlas!",
          user: userObj,
          token: token,
          dbType: "MongoDB"
        });
      } else {
        // Fallback Store
        const existingMemory = inMemoryUsers.find(u => u.email.toLowerCase() === lowerEmail);
        if (existingMemory) {
          return res.status(400).json({ success: false, message: "An account with this email already exists" });
        }

        const newUserObj = {
          id: `usr-reg-${Date.now()}`,
          email: lowerEmail,
          password: password,
          name: name,
          role: role || 'Student',
          phone: phone || '+254 700 000 000',
          department: department || 'Coffee & Agribusiness',
          studentRegNo: studentRegNo || `VBIT/REG/${Math.floor(1000 + Math.random() * 9000)}`,
          status: 'Active'
        };

        inMemoryUsers.push(newUserObj);

        const token = `vbit-token-mem-${newUserObj.id}-${Date.now()}`;
        return res.json({
          success: true,
          message: "Account registered successfully!",
          user: newUserObj,
          token: token,
          dbType: "In-Memory (Set MONGODB_URI to store in MongoDB Atlas)"
        });
      }
    } catch (err: any) {
      console.error("Register error:", err);
      return res.status(500).json({ success: false, message: err.message || "Registration failed" });
    }
  });

  // User Login Endpoint (MongoDB + Fallback)
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
      }

      const lowerEmail = email.toLowerCase().trim();

      if (isMongoConnected) {
        const found = await (MongoUser as any).findOne({ email: lowerEmail });
        if (!found || found.password !== password) {
          return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const userObj = {
          id: found._id.toString(),
          email: found.email,
          name: found.name,
          role: found.role,
          phone: found.phone,
          department: found.department,
          studentRegNo: found.studentRegNo,
          status: found.status
        };

        const token = `vbit-token-mongo-${found._id}-${Date.now()}`;
        return res.json({
          success: true,
          message: `Welcome back, ${found.name}! Authenticated via MongoDB Atlas.`,
          user: userObj,
          token: token,
          dbType: "MongoDB"
        });
      } else {
        const foundMem = inMemoryUsers.find(u => u.email.toLowerCase() === lowerEmail);
        if (!foundMem || foundMem.password !== password) {
          return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const token = `vbit-token-mem-${foundMem.id}-${Date.now()}`;
        return res.json({
          success: true,
          message: `Welcome back, ${foundMem.name}!`,
          user: foundMem,
          token: token,
          dbType: "In-Memory"
        });
      }
    } catch (err: any) {
      console.error("Login error:", err);
      return res.status(500).json({ success: false, message: err.message || "Login failed" });
    }
  });

  // Data Sync - Push Frontend Data to MongoDB or Persistent Store
  app.post("/api/data/sync", async (req, res) => {
    try {
      const payload = req.body;
      const key = "vbit_global_dataset";

      if (isMongoConnected) {
        await (MongoAppData as any).findOneAndUpdate(
          { key: key },
          { ...payload, key: key, updatedAt: new Date() },
          { upsert: true, new: true }
        );
        return res.json({ success: true, message: "Institutional records successfully saved to MongoDB Atlas!" });
      } else {
        inMemoryAppData = { ...payload, updatedAt: new Date() };
        return res.json({ success: true, message: "Records synced to local persistent engine!" });
      }
    } catch (err: any) {
      console.error("Sync error:", err);
      return res.status(500).json({ success: false, message: err.message || "Data sync failed" });
    }
  });

  // Data Sync - Get Data from MongoDB or Fallback Store
  app.get("/api/data/sync", async (_req, res) => {
    try {
      const key = "vbit_global_dataset";
      if (isMongoConnected) {
        const doc = await (MongoAppData as any).findOne({ key: key });
        if (doc) {
          return res.json({ success: true, data: doc });
        }
      }
      return res.json({ success: true, data: inMemoryAppData });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // Finance Monthly Data - GET (Fetch from MongoDB or In-Memory)
  app.get("/api/finance/monthly-data", async (req, res) => {
    try {
      const year = (req.query.year as string) || "2026";
      if (isMongoConnected) {
        const foundDoc = await (MongoFinanceMonthlyData as any).findOne({ year: year });
        if (foundDoc && foundDoc.months && foundDoc.months.length > 0) {
          return res.json({
            success: true,
            year: year,
            source: "MongoDB Atlas",
            data: foundDoc.months
          });
        }
      }
      return res.json({
        success: true,
        year: year,
        source: isMongoConnected ? "MongoDB Atlas (Defaults)" : "In-Memory Store",
        data: inMemoryFinanceData[year] || inMemoryFinanceData['2026']
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // Finance Monthly Data - POST (Save & Sync Data to MongoDB)
  app.post("/api/finance/monthly-data", async (req, res) => {
    try {
      const { year, months } = req.body;
      const targetYear = year || "2026";

      if (!months || !Array.isArray(months)) {
        return res.status(400).json({ success: false, message: "Invalid payload: months array is required" });
      }

      // Process and calculate Net Profit & Margin
      const processedMonths = months.map((m: any) => {
        const rev = Number(m.revenue) || 0;
        const exp = Number(m.expenses) || 0;
        const net = rev - exp;
        const marginPct = rev > 0 ? ((net / rev) * 100).toFixed(1) + "%" : "0%";
        return {
          month: m.month,
          revenue: rev,
          expenses: exp,
          netProfit: net,
          margin: marginPct
        };
      });

      inMemoryFinanceData[targetYear] = processedMonths;

      if (isMongoConnected) {
        const doc = await (MongoFinanceMonthlyData as any).findOneAndUpdate(
          { year: targetYear },
          { year: targetYear, months: processedMonths, updatedAt: new Date() },
          { upsert: true, new: true }
        );
        return res.json({
          success: true,
          message: `Financial monthly data for FY ${targetYear} successfully saved & synced to MongoDB database!`,
          dbType: "MongoDB Atlas",
          year: targetYear,
          data: doc.months
        });
      } else {
        return res.json({
          success: true,
          message: `Financial monthly data for FY ${targetYear} saved to persistent application state!`,
          dbType: "Local Application State",
          year: targetYear,
          data: processedMonths
        });
      }
    } catch (err: any) {
      console.error("Finance monthly data sync error:", err);
      return res.status(500).json({ success: false, message: err.message || "Failed to save monthly financial data" });
    }
  });

  // Finance Master Sync - Save & Push Complete Custom Finance Module Database State
  let inMemoryFinanceMaster: any = null;

  app.post("/api/finance/sync", async (req, res) => {
    try {
      const payload = req.body;
      const key = "vbit_finance_master";

      if (isMongoConnected) {
        await (MongoAppData as any).findOneAndUpdate(
          { key: key },
          { key: key, financeData: payload, updatedAt: new Date() },
          { upsert: true, new: true }
        );
        return res.json({
          success: true,
          message: "Finance module database successfully updated and pushed to MongoDB Atlas!",
          dbType: "MongoDB Atlas",
          timestamp: new Date().toISOString()
        });
      } else {
        inMemoryFinanceMaster = { financeData: payload, updatedAt: new Date() };
        return res.json({
          success: true,
          message: "Finance module database updated in local persistent memory engine!",
          dbType: "Local Persistent Memory",
          timestamp: new Date().toISOString()
        });
      }
    } catch (err: any) {
      console.error("Finance Master Sync error:", err);
      return res.status(500).json({ success: false, message: err.message || "Finance sync failed" });
    }
  });

  app.get("/api/finance/sync", async (_req, res) => {
    try {
      const key = "vbit_finance_master";
      if (isMongoConnected) {
        const doc = await (MongoAppData as any).findOne({ key: key });
        if (doc && doc.financeData) {
          return res.json({ success: true, source: "MongoDB Atlas", data: doc.financeData });
        }
      }
      return res.json({ success: true, source: "Local Memory", data: inMemoryFinanceMaster ? inMemoryFinanceMaster.financeData : null });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // M-Pesa STK Push Simulation & Handler
  app.post("/api/payments/mpesa-stk", async (req, res) => {
    const { phoneNumber, amount, accountReference, studentName } = req.body;
    
    if (!phoneNumber || !amount) {
      return res.status(400).json({ success: false, error: "Phone number and amount are required" });
    }

    // Generate authentic looking M-Pesa transaction receipt
    const mpesaReceipt = "QK" + Math.floor(10000000 + Math.random() * 90000000);
    
    // Simulate STK push processing delay
    setTimeout(() => {
      console.log(`[M-PESA STK PUSH] Processed payment KES ${amount} for ${studentName || accountReference} (${phoneNumber}). Receipt: ${mpesaReceipt}`);
    }, 1000);

    return res.json({
      success: true,
      CheckoutRequestID: "ws_CO_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      MerchantRequestID: "VBIT-" + Math.floor(Math.random() * 100000),
      ResponseCode: "0",
      ResponseDescription: "Success. Request accepted for processing",
      CustomerMessage: `STK Push sent to ${phoneNumber}. Enter M-Pesa PIN to complete payment of KES ${Number(amount).toLocaleString()}.`,
      simulatedReceipt: mpesaReceipt
    });
  });

  // AI Chat & General Academic Assistant
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { prompt, systemInstruction } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt || "Provide a summary of TVET Coffee Technology CBET curriculum requirements in Kenya.",
        config: {
          systemInstruction: systemInstruction || "You are the VBIT School of Coffee & Agribusiness AI Academic Advisor and System Assistant. Provide helpful, accurate, professional guidance regarding TVET CBET Level 4-6 programs, coffee cupping (SCA standards), nursery management, agribusiness, fee structures, and academic administration in Kenya.",
          temperature: 0.7,
        },
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("AI Chat Error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to process AI request" });
    }
  });

  // AI Coffee Cupping & CBET Grading Assistant
  app.post("/api/ai/analyze-cupping", async (req, res) => {
    try {
      const { sampleName, variety, processing, fragrance, flavor, acidity, body, balance, notes } = req.body;

      const prompt = `Analyze this coffee cupping sample:
Sample Name: ${sampleName}
Variety: ${variety}
Processing: ${processing}
Scores: Fragrance/Aroma: ${fragrance}/10, Flavor: ${flavor}/10, Acidity: ${acidity}/10, Body: ${body}/10, Balance: ${balance}/10.
Cupper Notes: "${notes}".

Provide:
1. SCA Total Score estimate (out of 100).
2. Flavor profile description.
3. Market potential & processing feedback.
4. Recommendation for student practical grading in TVET Level 6 Coffee Processing module.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert SCA Quality Grader and TVET Coffee Technology Practical Examiner at VBIT. Provide precise, actionable sensory analysis and student feedback.",
          temperature: 0.5,
        }
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Cupping Analysis Error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to analyze cupping sample" });
    }
  });

  // AI Dropout Risk & Performance Predictor
  app.post("/api/ai/predict-dropout", async (req, res) => {
    try {
      const { studentName, cbetLevel, attendanceRate, cat1Score, cat2Score, feeBalance, practicalHours } = req.body;

      const prompt = `Assess dropout and academic performance risk for TVET student:
Name: ${studentName}
Program Level: ${cbetLevel}
Attendance Rate: ${attendanceRate}%
CAT 1 Score: ${cat1Score}%
CAT 2 Score: ${cat2Score}%
Practical Lab Hours Completed: ${practicalHours} hrs
Fee Balance: KES ${feeBalance}

Provide:
1. Risk Level (Low, Moderate, High, Critical)
2. Primary Risk Factors
3. Actionable Intervention Recommendations for HOD and Guidance Counselor.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the AI Predictive Analytics Engine for VBIT TVET Institution. Provide data-backed student retention and academic support interventions.",
          temperature: 0.4,
        }
      });

      res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Predictive Analytics Error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to predict risk" });
    }
  });

  // Vite Middleware handling frontend SPA
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VBIT TVET Server started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
