const express =
   require("express");

const router =
   express.Router();

const monthlyController =
   require(
      "../controllers/monthly.controller.js"
   );

// Monthly Generation

router.get(
   "/:siteId",
   monthlyController
      .getMonthlyGeneration
);

module.exports =
   router;