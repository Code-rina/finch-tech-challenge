require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const axios = require("axios");

app.post("/api/connect-session", async (req, res) => {
  try {
    const credentials = Buffer.from(
      `${process.env.FINCH_CLIENT_ID}:${process.env.FINCH_CLIENT_SECRET}`
    ).toString("base64");

    const response = await axios.post(
      "https://api.tryfinch.com/connect/sessions",
      {
        customer_id: `katerina-tech-challenge-${Date.now()}`,
        customer_name: "Katerina Test Company",
        products: ["company", "directory", "individual", "employment"],
        redirect_uri: "http://localhost:3000/callback",
        sandbox: "finch"
      },
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(
      "Finch Connect error:",
      error.response?.data || error.message
    );

    res.status(error.response?.status || 500).json({
      error: "Unable to create Finch Connect session",
      details: error.response?.data || error.message
    });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

let accessToken = null;

app.get("/callback", async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.status(400).send("Missing authorization code.");
  }

  try {
    const response = await axios.post(
      "https://api.tryfinch.com/auth/token",
      {
        client_id: process.env.FINCH_CLIENT_ID,
        client_secret: process.env.FINCH_CLIENT_SECRET,
        code,
        redirect_uri: "http://localhost:3000/callback"
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    accessToken = response.data.access_token;

    console.log("Finch connection successful.");

    res.send(`
      <h1>Connected successfully!</h1>
      <p>Your Finch provider is now connected.</p>
      <a href="/">Return to application</a>
    `);
  } catch (error) {
    console.error(
      "Token exchange error:",
      error.response?.data || error.message
    );

    res.status(500).send("Unable to complete Finch connection.");
  }
});

app.get("/api/company", async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({
      error: "No Finch provider connected."
    });
  }

  try {
    const response = await axios.get(
      "https://api.tryfinch.com/employer/company",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Finch-API-Version": "2020-09-17"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
  const finchError = error.response?.data;

  console.error(
    "Company API error:",
    finchError || error.message
  );

  if (
    error.response?.status === 501 ||
    finchError?.finch_code === "not_implemented_error"
  ) {
    return res.status(501).json({
      error: "Company data is not supported by this provider.",
      code: "not_implemented"
    });
  }

  res.status(error.response?.status || 500).json({
    error: "Unable to retrieve company information."
  });
}
});

app.get("/api/directory", async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({
      error: "No Finch provider connected."
    });
  }

  try {
    const response = await axios.get(
      "https://api.tryfinch.com/employer/directory",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Finch-API-Version": "2020-09-17"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
  const finchError = error.response?.data;

  console.error(
    "Directory API error:",
    finchError || error.message
  );

  if (
    error.response?.status === 501 ||
    finchError?.finch_code === "not_implemented_error"
  ) {
    return res.status(501).json({
      error: "Directory data is not supported by this provider.",
      code: "not_implemented"
    });
  }

  res.status(error.response?.status || 500).json({
    error: "Unable to retrieve employee directory."
  });
}
});

app.post("/api/individual", async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({
      error: "No Finch provider connected."
    });
  }

  const { individual_id } = req.body;

  try {
    const response = await axios.post(
      "https://api.tryfinch.com/employer/individual",
      {
        requests: [{ individual_id }]
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Finch-API-Version": "2020-09-17",
          "Content-Type": "application/json"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
  const finchError = error.response?.data;

  console.error(
    "Individual API error:",
    finchError || error.message
  );

  if (
    error.response?.status === 501 ||
    finchError?.finch_code === "not_implemented_error"
  ) {
    return res.status(501).json({
      error: "Individual data is not supported by this provider.",
      code: "not_implemented"
    });
  }

  res.status(error.response?.status || 500).json({
    error: "Unable to retrieve individual information."
  });
}
});

app.post("/api/employment", async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({
      error: "No Finch provider connected."
    });
  }

  const { individual_id } = req.body;

  try {
    const response = await axios.post(
      "https://api.tryfinch.com/employer/employment",
      {
        requests: [{ individual_id }]
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Finch-API-Version": "2020-09-17",
          "Content-Type": "application/json"
        }
      }
    );

    res.json(response.data);
  } catch (error) {
  const finchError = error.response?.data;

  console.error(
    "Employment API error:",
    finchError || error.message
  );

  if (
    error.response?.status === 501 ||
    finchError?.finch_code === "not_implemented_error"
  ) {
    return res.status(501).json({
      error: "Employment data is not supported by this provider.",
      code: "not_implemented"
    });
  }

  res.status(error.response?.status || 500).json({
    error: "Unable to retrieve employment information."
  });
  }
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});