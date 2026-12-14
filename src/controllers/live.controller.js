const liveService =
   require("../services/live.service.js");

exports.getLiveData =
async (req, res) => {

   try {

      const {
         siteId
      } = req.params;

      const data =
         await liveService.getLiveData(
            siteId
         );

      if (!data.success) {

         return res
            .status(400)
            .json(data);

      }

      return res
         .status(200)
         .json(data);

   }

   catch (err) {

      console.log(
         "LIVE CONTROLLER ERROR:",
         err
      );

      return res
         .status(500)
         .json({

            success: false,

            message:
               err.message

         });

   }

};