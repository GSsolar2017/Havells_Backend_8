const reportingService = require("../services/reporting.service");

function sendError(res, error) {
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Reporting API error"
  });
}

exports.getVariables = async (req, res) => {
  try {
    const variables = await reportingService.getVariables(req.body.siteIds || []);
    return res.json({ success: true, variables });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.generate = async (req, res) => {
  try {
    return res.json(await reportingService.generate(req.body));
  } catch (error) {
    return sendError(res, error);
  }
};
