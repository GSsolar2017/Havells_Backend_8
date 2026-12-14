const express = require("express");
const reportingController = require("../controllers/reporting.controller");

const router = express.Router();

router.post("/reporting/variables", reportingController.getVariables);
router.post("/reporting/generate", reportingController.generate);

module.exports = router;
