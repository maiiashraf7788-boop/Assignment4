const express = require("express");
const app = express();
const fs = require("node:fs");
const { randomUUID } = require("node:crypto");

const port = 3000;
const FILE_PATH = "file.json";

app.use(express.json());

function getUsers(callback) {
  fs.readFile(FILE_PATH, "utf-8", (err, data) => {
    if (err) return callback(err);
    const users = data ? JSON.parse(data) : [];
    callback(null, users);
  });
}

app.post("/addUser", (req, res) => {
  const { name, email, age } = req.body;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const checkExist = users.find(user => user.email === email);
    if (checkExist) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const addedUser = {
      id: randomUUID(),
      name,
      email,
      age
    };

    users.push(addedUser);

    fs.writeFile(FILE_PATH, JSON.stringify(users, null, 2), err => {
      if (err) {
        return res.status(500).json({ message: "Error writing file" });
      }

      res.status(201).json({
        message: "User added successfully",
        user: addedUser
      });
    });
  });
});

app.patch("/update/:id", (req, res) => {
  const userId = req.params.id;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const user = users.find(user => user.id === userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    Object.assign(user, req.body);

    fs.writeFile(FILE_PATH, JSON.stringify(users, null, 2), err => {
      if (err) {
        return res.status(500).json({ message: "Error writing file" });
      }

      res.json({
        message: "User updated successfully",
        user
      });
    });
  });
});

app.delete("/delete/:id", (req, res) => {
  const userId = req.params.id;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const user = users.find(user => user.id === userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUsers = users.filter(user => user.id !== userId);

    fs.writeFile(FILE_PATH, JSON.stringify(updatedUsers, null, 2), err => {
      if (err) {
        return res.status(500).json({ message: "Error writing file" });
      }

      res.json({
        message: "User deleted successfully",
        user
      });
    });
  });
});

app.get("/users", (req, res) => {
  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }
    res.json(users);
  });
});

app.get("/user-by-id/:id", (req, res) => {
  const { id } = req.params;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const userExist = users.find(user => user.id === id);
    if (userExist) {
      res.json(userExist);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });
});

app.get("/user-by-name", (req, res) => {
  const { name } = req.query;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const userExist = users.find(
      user => user.name.toLowerCase() === name.toLowerCase()
    );

    if (userExist) {
      res.json(userExist);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });
});

app.get("/user/filter", (req, res) => {
  const { minAge } = req.query;

  getUsers((err, users) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const filteredUsers = users.filter(user => user.age >= minAge);
    res.json(filteredUsers);
  });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
