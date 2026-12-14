const express =
require("express");

const router =
express.Router();

const controller =
require("../controllers/invertersLive.controller");

router.get(
   "/:siteId",
   controller.getInverterDashboard
);

module.exports =
router;