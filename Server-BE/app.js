import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import bodyParser from "body-parser";
import cors from "cors";
import pool from "./db.js";
import verifyToken from "./middleware/verifyToken.js";
import router from "./router/router.js";

const app = express();
const PORT = 5000;
const JWT_SECRET = "your_jwt_secret";

app.use(bodyParser.json());
app.use(cors());
app.use('/', router);

//hashed password function

const generateHashedPassword = async (password = "123456!") => {
  const saltRounds = 10;

  const hashedPassword = await bcrypt.hash(password, saltRounds);
  console.log(`Contraseña original: ${password}`);
  console.log(`Hashed password: ${hashedPassword}`);
  return hashedPassword;
}


// Routes

// Home endpoint
app.get("/", (req, res) => {
  res.status(200).json({ message: "Welcome to the API", status: "running" });
});


app.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userResult.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/api/video", verifyToken, async (req, res) => {
  try {
    const { title, url } = req.body;

    if (!title || !url) {
      return res.status(400).json({ message: "Title and URL are required" });
    }

    const newVideo = {
      id: Date.now(),
      title: title,
      url: url,
      ownerId: req.user.id,
    };

    console.log("Nuevo video creado:", newVideo);

    res.status(201).json({ message: "Video created successfully", video: newVideo });

  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Note: /users routes have been moved to ./router/users.js and are mounted at /users

app.get("/generate-hash", async (req, res) => {
  try {
    await generateHashedPassword();
    res.status(200).json({ message: "Check console for hashed password" });
  } catch (error) {
    res.status(500).json({ message: "Error generating hash" });
  }
});



app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));


