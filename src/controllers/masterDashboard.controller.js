// 16/06/2026
// ==============
// const masterDashboardService = require("../services/masterDashboard.service");

// exports.getMasterLiveGeneration =
// async (req, res) => {

//    try {

//       const data =
//       await masterDashboardService
//       .getMasterLiveGeneration();

//       return res.status(200).json({
//          success: true,
//          data
//       });

//    } catch (error) {

//       return res.status(500).json({
//          success: false,
//          message: error.message
//       });

//    }

// };

// exports.getMasterLiveGenerationGraph =
// async (req, res) => {

//    try {
//       const data =
//          await masterDashboardService
//          .getMasterLiveGenerationGraph(
//             req.query.date
//          );

//       return res.status(200).json({
//          success: true,
//          data
//       });

//    } catch (error) {

//       console.log(
//          "MASTER LIVE GENERATION GRAPH ERROR:",
//          error
//       );

//       return res.status(500).json({
//          success: false,
//          message: error.message
//       });
//    }
// };
// ====================================================

const masterDashboardService =
   require("../services/masterDashboard.service");

exports.getMasterLiveGeneration =
   async (req, res) => {
      const result =
         await masterDashboardService
            .getMasterLiveGeneration();

      res.json(result);
   };

exports.getMasterLiveGenerationGraph =
   async (req, res) => {
      const result =
         await masterDashboardService
            .getMasterLiveGenerationGraph(
               req.query.date
            );

      res.json(result);
   };



// ============================================ 1st api's

// const masterLiveService =
// require("../services/masterLive.service");

// exports.getMasterLive = async (req, res) => {
//    try {
//       const data =
//          await masterLiveService.getMasterLive();

//       res.json(data);

//    } catch (err) {
//       res.status(500).json({
//          success: false,
//          message: err.message
//       });
//    }
// };
