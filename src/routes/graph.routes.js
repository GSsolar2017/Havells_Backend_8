const express =
require("express");

const router =
express.Router();

const graphController =
require(
   "../controllers/graph.controller"
);

// Individual Inverters Graph
router.get(
   "/inverter-generation/:siteId",
   graphController
   .getInverterGenerationGraph
);

// SOLAR GENERATION GRAPH
router.get(
  '/:siteId/solar-generation',
  graphController.getSolarGenerationGraph
);

// IMPORT EXPORT GRAPH
router.get(
  '/:siteId/import-export',
  graphController.getImportExportGraph
);

// INVERTER GRAPH
router.get(
  '/:siteId/inverters',
  graphController.getInverterGraph
);

// ENERGY SOURCE GRAPH
router.get(
  '/:siteId/energy-sources',
  graphController.getEnergySourceGraph
);

// Get Inverters Live Graph
router.get(
  '/:siteId/live-inverters',
  graphController.getInverterLiveGraph
);

module.exports =
router;