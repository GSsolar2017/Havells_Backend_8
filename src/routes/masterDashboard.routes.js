const express =
require("express");

const router =
express.Router();

const masterDashboardController =
require("../controllers/masterDashboard.controller");

router.get(
   "/live-generation",
   masterDashboardController.getMasterLiveGeneration
);

router.get(
   "/live-generation-graph",
   masterDashboardController.getMasterLiveGenerationGraph
);

module.exports = router;

// =================================1st api's   
// const express =
// require("express");

// const router =
// express.Router();

// const masterLiveController =
// require("../controllers/masterLive.controller");

// router.get(
//    "/live",
//    masterLiveController.getMasterLive
// );

// module.exports = router;