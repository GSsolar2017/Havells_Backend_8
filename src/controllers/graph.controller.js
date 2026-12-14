const graphService =
require(
   "../services/graph.service"
);

const graphInverterLive = require("../services/liveInverterGraph.service");

exports.getInverterGenerationGraph =
async (
   req,
   res
) => {

   try {

      const {
         siteId
      } = req.params;

      const {
         date
      } = req.query;

      const data =
      await graphService
      .getInverterGenerationGraph(
         siteId,
         date
      );

      return res
      .status(200)
      .json({

         success: true,

         data

      });

   } catch (error) {

      console.error(
         "Inverter Graph Error:",
         error
      );

      return res
      .status(500)
      .json({

         success: false,

         message:
         error.message

      });

   }

};

exports.getSolarGenerationGraph =
async (req, res) => {

   try {

      const data =
         await graphService
         .getSolarGenerationGraph(
            req.params.siteId,
            req.query.date
         );

      res.json(data);

   } catch (err) {

      res.status(500).json({
         error: err.message
      });

   }

};

exports.getImportExportGraph =
async (req, res) => {

   try {

      const data =
         await graphService
         .getImportExportGraph(
            req.params.siteId,
            req.query.date
         );

      res.json(data);

   } catch (err) {

      res.status(500).json({
         error: err.message
      });

   }

};

exports.getInverterGraph =
async (req, res) => {

   try {

      const data =
         await graphService
         .getInverterGraph(
            req.params.siteId,
            req.query.date
         );

      res.json(data);

   } catch (err) {

      res.status(500).json({
         error: err.message
      });

   }

};

exports.getEnergySourceGraph =
async (req, res) => {

   try {

      const data =
         await graphService
         .getEnergySourceGraph(
            req.params.siteId,
            req.query.date
         );

      res.json(data);

   } catch (err) {

      res.status(500).json({
         error: err.message
      });

   }

};


exports.getInverterLiveGraph =
async (req, res) => {

   try {

      const data =
         await graphInverterLive
         .getInverterLiveGraph(
            req.params.siteId,
            req.query.date
         );

      res.json(data);

   } catch (err) {

  console.log("================================");
  console.log(err);
  console.log(err.stack);
  console.log("================================");

  res.status(500).json({
     error: err.message
  });

}

};