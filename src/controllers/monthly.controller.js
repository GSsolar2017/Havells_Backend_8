const monthlyService =
   require("../services/monthly.service");

exports.getMonthlyGeneration =
async (req, res) => {

   try {

      const { siteId } =
         req.params;

      const result =
         await monthlyService
            .getMonthlyGeneration(
               siteId
            );

      return res.status(200)
         .json(result);

   }

   catch (err) {

      console.log(
         "MONTHLY CONTROLLER ERROR:",
         err
      );

      return res.status(500)
         .json({

            success: false,

            message:
               err.message

         });

   }

};