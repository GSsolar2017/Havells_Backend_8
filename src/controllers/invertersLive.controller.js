const inverterLiveService =
require("../services/invertersLive.service");

exports.getInverterDashboard =
async (req, res) => {

   try {
      const data =
         await inverterLiveService
            .getInverterLive(
               req.params.siteId
            );

      res.json(data);

   } catch (err) {
      res.status(500).json({
         success: false,
         message: err.message
      });
   }

};