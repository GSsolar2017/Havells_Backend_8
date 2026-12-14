require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/routes/auth.routes.js");
const liveRoutes = require("./src/routes/live.routes.js");
const monthlyRoutes = require("./src/routes/monthly.routes.js");
const graphRoutes = require("./src/routes/graph.routes.js");
const masterDashboardRoutes = require("./src/routes/masterDashboard.routes.js");
const inverterLiveRoutes = require("./src/routes/invertersLive.routes.js");
const reportsRoutes = require("./src/routes/reporting.routes.js");
const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Havells Backend Running");
});

// Auth
app.use('/api', authRoutes);

// Live
app.use('/api', liveRoutes);

// Monthly
app.use('/api', monthlyRoutes);

// Graph
app.use('/api', graphRoutes);

// MasterDashboard
app.use(
   "/api/master",
   masterDashboardRoutes
)

// Inverters Live 
app.use(
   "/api/inverter-live",
   inverterLiveRoutes
);

// Reports Routes
app.use("/api", reportsRoutes);

const PORT =
  process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(
    `Server Running On Port ${PORT}`
  );
});