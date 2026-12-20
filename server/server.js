const http = require("http");
const fs = require("fs");
const path = require("path");
const usersFile = path.join(__dirname, "users.json") 
const commentsFile = path.join(__dirname, "comments.json")
const ratingsFile = path.join(__dirname, "ratings.json")
const readUsers = () => {
  if (!fs.existsSync(usersFile)) {
    return [];
  }
  const raw = fs.readFileSync(usersFile, "utf8");
  if (!raw) {
    return [];
  }
  return JSON.parse(raw);
};

const writeUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users), "utf8");
};

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, "http://127.0.0.1:5000");

  if (req.method === "POST" && url.pathname === "/api/register") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const parsed = JSON.parse(body);
        const { username, email, password } = parsed;

        if (!email || !password) {
          res.writeHead(400);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "email and password is required",
            }),
          );
        }

        const users = readUsers();
        const alreadyExists = users.some((u) => u.email === email);

        if (alreadyExists) {
          res.writeHead(400);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "user with this email already exists",
            }),
          );
        }

        if (password.length < 8) {
          res.writeHead(400);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "password must be minimum 8 characters",
            }),
          );
        }

        const newUser = {
          id: (users.at(-1)?.id || 0) + 1,
          username: username || "",
          email,
          password,
        };

        users.push(newUser);
        writeUsers(users);

        const { password: _, ...safeUser } = newUser;

        res.writeHead(201);
        res.end(
          JSON.stringify({
            status: "success",
            message: "successfully registered",
            user: safeUser,
          }),
        );
      } catch (err) {
        res.writeHead(400);
        res.end(
          JSON.stringify({
            status: "failed",
            message: "wrong data",
          }),
        );
      }
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/login") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const { email, password } = JSON.parse(body);
        const users = readUsers();

        const foundUser = users.find(
          (u) => u.email === email && u.password === password,
        );

        if (!foundUser) {
          res.writeHead(401);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "email or password is incorrect",
            }),
          );
        }

        const { password: _, ...safeUser } = foundUser;

        res.writeHead(200);
        res.end(
          JSON.stringify({
            status: "success",
            message: "successfully logged in",
            user: safeUser,
          }),
        );
      } catch (err) {
        res.writeHead(400);
        res.end(
          JSON.stringify({
            status: "failed",
            message: "wrong JSON data",
          }),
        );
      }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/comments") {
    const targetType = url.searchParams.get("targetType");
    const targetId = url.searchParams.get("targetId");

    if (!targetType || !targetId) {
      res.writeHead(400);
      return res.end(
        JSON.stringify({
          status: "failed",
          message: "targetType and targetId is required",
        }),
      );
    }

    if (!fs.existsSync(commentsFile)) {
      res.writeHead(200);
      return res.end(JSON.stringify([]));
    }

    const raw = fs.readFileSync(commentsFile, "utf8");
    if (!raw) {
      res.writeHead(200);
      return res.end(JSON.stringify([]));
    }

    const data = JSON.parse(raw);
    const filteredComment = [];

    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (
        String(item.targetType) === String(targetType) &&
        String(item.targetId) === String(targetId)
      ) {
        filteredComment.push(item);
      }
    }

    res.writeHead(200);
    return res.end(JSON.stringify(filteredComment));
  }

  if (req.method === "POST" && url.pathname === "/api/comments") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const { targetId, targetType, text, userId, username } =
          JSON.parse(body);

        if (
          !targetId ||
          (targetType !== "movie" &&
            targetType !== "tv" &&
            targetType !== "artist") ||
          !text ||
          text.trim() === ""
        ) {
          res.writeHead(400);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "all data is required",
            }),
          );
        }

        if (!userId || !username) {
          res.writeHead(401);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "you should be logged in to comment",
            }),
          );
        }

        let comments = [];
        if (fs.existsSync(commentsFile)) {
          const raw = fs.readFileSync(commentsFile, "utf8");
          if (raw) {
            comments = JSON.parse(raw);
          }
        }

        const newComment = {
          id: (comments.at(-1)?.id || 0) + 1,
          targetType: String(targetType),
          targetId: String(targetId),
          userId: userId,
          username: username,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        };

        comments.push(newComment);
        fs.writeFileSync(commentsFile, JSON.stringify(comments), "utf8");

        res.writeHead(201);
        return res.end(
          JSON.stringify({
            status: "success",
            comment: newComment,
          }),
        );
      } catch (err) {
        res.writeHead(400);
        return res.end(
          JSON.stringify({
            status: "failed",
            message: "wrong JSON data",
          }),
        );
      }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/ratings") {
    const targetType = url.searchParams.get("targetType");
    const targetId = url.searchParams.get("targetId");
    const userId = url.searchParams.get("userId");

    if (!targetType || !targetId) {
      res.writeHead(400);
      return res.end(
        JSON.stringify({
          status: "failed",
          message: "targetType and targetId is required",
        }),
      );
    }

    let data = [];
    if (fs.existsSync(ratingsFile)) {
      const raw = fs.readFileSync(ratingsFile, "utf8");
      if (raw && raw.trim() !== "") {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          data = parsed;
        }
      }
    }

    const filteredRatings = [];
    let sum = 0;
    let userRating = null;

    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (
        String(item.targetType) === String(targetType) &&
        String(item.targetId) === String(targetId)
      ) {
        filteredRatings.push(item);
        sum += Number(item.rating);

        if (userId && String(item.userId) === String(userId)) {
          userRating = Number(item.rating);
        }
      }
    }

    const count = filteredRatings.length;

    let average = 0;

    if (count > 0) {
      average = Math.round(sum / count * 10) / 10;
    }

    res.writeHead(200);
    return res.end(
      JSON.stringify({
        average: average,
        count: count,
        ratings: filteredRatings,
        userRating: userRating,
      }),
    );
  }

  if (req.method === "POST" && url.pathname === "/api/ratings") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const { targetId, targetType, rating, userId, username } =
          JSON.parse(body);

        let numRating = Number(rating);

        if (!userId || !username) {
          res.writeHead(401);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "you should be logged in to give rating",
            }),
          );
        }

        if (
          !targetId ||
          (targetType !== "movie" &&
            targetType !== "tv" &&
            targetType !== "artist") ||
          rating === undefined ||
          rating === null ||
          rating === "" ||
          Number.isNaN(numRating) ||
          numRating < 1 ||
          numRating > 10
        ) {
          res.writeHead(400);
          return res.end(
            JSON.stringify({
              status: "failed",
              message: "all data is required",
            }),
          );
        }

        let data = [];

        if (fs.existsSync(ratingsFile)) {
          const raw = fs.readFileSync(ratingsFile, "utf8");
          if (raw && raw.trim() !== "") {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              data = parsed;
            }
          }
        }

        let existingIndex = -1;

        for (let i = 0; i < data.length; i++) {
          if (
            String(data[i].userId) === String(userId) &&
            String(data[i].targetType) === String(targetType) &&
            String(data[i].targetId) === String(targetId)
          ) {
            existingIndex = i;
            break;
          }
        }

        if (existingIndex !== -1) {
          data[existingIndex].rating = numRating;

          data[existingIndex].username = username;

          data[existingIndex].updatedAt = new Date().toISOString();
        } else {
          data.push({
            id: (data.at(-1)?.id || 0) + 1,
            targetType: targetType,
            targetId: String(targetId),
            userId: userId,
            username: username,
            rating: numRating,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        fs.writeFileSync(ratingsFile, JSON.stringify(data), "utf8");

        let sum = 0;
        let count = 0;

        for (let i = 0; i < data.length; i++) {
          if (
            String(data[i].targetType) === String(targetType) &&
            String(data[i].targetId) === String(targetId)
          ) {
            sum = sum + Number(data[i].rating);
            count = count + 1;
          }
        }

        let average = 0;

        if (count > 0) {
          average = Math.round(sum / count * 10) / 10;
        }

        res.writeHead(201);
        return res.end(
          JSON.stringify({
            status: "success",
            average: average,
            count: count,
            userRating: numRating,
          }),
        );
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(
          JSON.stringify({
            status: "failed",
            message: "Invalid request data",
          }),
        );
      }
    });
    return
  }

  res.writeHead(404);
  res.end(
    JSON.stringify({
      status: "failed",
      message: "url not found",
    }),
  );
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`BrokeFlix server running on port ${PORT}`);
});