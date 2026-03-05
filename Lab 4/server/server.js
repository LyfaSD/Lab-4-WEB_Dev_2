const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const sqlite = new Database("sqlite.db");
const db = drizzle(sqlite);

const app = express();
app.use(express.json());
app.use(cors());

const Database = require("better-sqlite3");
const { drizzle } = require("drizzle-orm/better-sqlite3");
const { eq } = require("drizzle-orm");

const { users, todos } = require("./db/schema");


//----------------------------------------------------------------------------------

function verifyToken(req, res, next) {

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(403).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secretkey");

    req.user = decoded;

    next();

  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
}

//---------------------------------------------------------------------------------

app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.insert(users).values({
      email,
      password: hashedPassword
    });

    res.json({ message: "User registered successfully" });

  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
});

//---------------------------------------------------------------------------------

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await db.select().from(users).where(eq(users.email, email));

    if (user.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const validPassword = await bcrypt.compare(password, user[0].password);

    if (!validPassword) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { userId: user[0].id },
      "secretkey",
      { expiresIn: "1h" }
    );

    res.json({ token });

  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
});

app.get("/todos", verifyToken, async (req, res) => {

  try {

    const userTodos = await db
      .select()
      .from(todos)
      .where(eq(todos.userId, req.user.userId));

    res.json(userTodos);

  } catch (error) {

    res.status(500).json({ message: "Failed to fetch todos" });

  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});

