const express =
   require("express");

const router =
   express.Router();

const liveController =
   require(
      "../controllers/live.controller.js"
   );

// GET LIVE DATA

router.get(
   "/live/:siteId",
   liveController.getLiveData
);

module.exports =
   router;