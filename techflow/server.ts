import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, query, where, limit } from 'firebase/firestore';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase config
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf-8'));
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Seeding Logic
  const seedData = async () => {
    console.log("Checking if seeding is needed...");
    try {
      const ticketsSnap = await getDocs(query(collection(db, 'tickets'), limit(1)));
      if (ticketsSnap.empty) {
        console.log("Seeding Firestore with initial data...");
        
        const initialUsers = [
          { id: "ADMIN-01", username: "admin", password: "123", role: "admin", name: "Super Administrateur" },
          { id: "TECH-01", username: "tech", password: "123", role: "technician", name: "Jean Tech" },
          { id: "TECH-02", username: "coord", password: "123", role: "coordinator", name: "Marc Coordination" },
        ];

        const initialTechs = [
          { id: "TECH-01", name: "Jean Dupont", specialty: "IT & Réseaux", status: "active", email: "j.dupont@entreprise.com" },
          { id: "TECH-02", name: "Marie Curie", specialty: "Maintenance Industrielle", status: "active", email: "m.curie@entreprise.com" },
          { id: "TECH-03", name: "Alan Turing", specialty: "Électronique", status: "on_break", email: "a.turing@entreprise.com" }
        ];

        const initialTickets = [
          {
            id: "T-1001",
            title: "Installation Internet Fibre",
            description: "Installation complète de la fibre optique et configuration box.",
            status: "open",
            priority: "high",
            technicianId: "TECH-01",
            createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
            location: "Paris - Siège",
            category: "Installation",
            clientName: "Jean Dupont",
            clientPhone: "06 12 34 56 78",
            address: "123 Rue de la Paix, 75002 Paris",
            clientRequest: "Besoin urgent d'internet pour le télétravail.",
            assignmentDate: new Date(Date.now() - 3600000 * 2).toISOString(),
            dueDate: new Date(Date.now() + 3600000 * 48).toISOString()
          }
        ];

        await Promise.all([
          ...initialUsers.map(u => setDoc(doc(db, 'users', u.id), u)),
          ...initialTechs.map(t => setDoc(doc(db, 'technicians', t.id), t)),
          ...initialTickets.map(t => setDoc(doc(db, 'tickets', t.id), t))
        ]);
        console.log("Seeding completed.");
      } else {
        console.log("Database already has data, skipping seeding.");
      }
    } catch (err) {
      console.error("Error during seeding:", err);
    }
  };

  console.log("Starting seeding process...");
  await seedData();
  console.log("Seeding process finished.");

  // API Routes
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    try {
      const q = query(collection(db, "users"), where("username", "==", username), where("password", "==", password), limit(1));
      const snaps = await getDocs(q);
      if (!snaps.empty) {
        const user = snaps.docs[0].data();
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      } else {
        res.status(401).json({ error: "Identifiants incorrects" });
      }
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Most other routes are now handled direct to Firestore via SDK in frontend
  // But we keep them here as wrappers for compatibility if needed
  app.get("/api/tickets", async (req, res) => {
    const snaps = await getDocs(collection(db, "tickets"));
    res.json(snaps.docs.map(d => ({ id: d.id, ...d.data() })));
  });

  app.get("/api/technicians", async (req, res) => {
    const snaps = await getDocs(collection(db, "technicians"));
    res.json(snaps.docs.map(d => ({ id: d.id, ...d.data() })));
  });

  app.get("/api/users", async (req, res) => {
    const snaps = await getDocs(collection(db, "users"));
    res.json(snaps.docs.map(d => {
      const { password, ...u } = d.data();
      return { id: d.id, ...u };
    }));
  });

  app.get("/api/dashboard/stats", async (req, res) => {
    const snaps = await getDocs(collection(db, "tickets"));
    const tickets = snaps.docs.map(d => d.data());
    const stats = {
      totalTickets: tickets.length,
      openTickets: tickets.filter(t => t.status === "open").length,
      inProgressTickets: tickets.filter(t => t.status === "in_progress").length,
      completedTickets: tickets.filter(t => t.status === "completed").length,
      ticketsByPriority: {
        high: tickets.filter(t => t.priority === "high" || t.priority === "critical").length,
        medium: tickets.filter(t => t.priority === "medium").length,
        low: tickets.filter(t => t.priority === "low").length,
      }
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
