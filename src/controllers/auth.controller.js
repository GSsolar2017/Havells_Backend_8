// const jwt = require("jsonwebtoken");

// const authService = require("../services/auth.service.js");

// exports.login =
// async (req, res) => {

//   try {

//     const {
//       email,
//       password
//     } = req.body;

//     const user =
//       await authService.login(
//         email,
//         password
//       );

//     const allowedSites =
//       Array.isArray(user.sites)
//         ? user.sites
//         : Array.isArray(user.siteId)
//           ? user.siteId
//           : user.siteId
//             ? [user.siteId]
//             : [];

//     const token =
//       jwt.sign(

//         {
//           email:
//             user.email,

//           role:
//             user.role,

//           sites:
//             user.sites
//         },

//         process.env.JWT_SECRET,

//         {
//           expiresIn:
//             "7d"
//         }

//       );

//     res.json({

//       success: true,

//       token,

//       user: {

//         email:
//           user.username,

//         role:
//           user.role,

//         sites:
//           user.sites
//       }

//     });

//   }

//   catch (err) {

//     res.status(400)
//       .json({

//         success: false,

//         message:
//           err.message

//       });

//   }

// };

const jwt = require("jsonwebtoken");

const authService = require("../services/auth.service.js");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await authService.login(email, password);

    const allowedSites = Array.isArray(user.sites)
      ? user.sites
      : Array.isArray(user.siteId)
        ? user.siteId
        : user.siteId
          ? [user.siteId]
          : [];

    const token = jwt.sign(
      {
        email: user.email || user.username,
        role: user.role,
        sites: allowedSites
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.json({
      success: true,
      token,
      user: {
        email: user.username || user.email,
        username: user.username || user.email,
        role: user.role,
        sites: allowedSites,
        siteId: allowedSites.length === 1 ? allowedSites[0] : allowedSites
      }
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};