// const bcrypt = require("bcryptjs");

// const { GetCommand } = require("@aws-sdk/lib-dynamodb");

// const dynamoDB = require("../aws/dynamodb.js");

// exports.login = async (email, password) => {

//     try {

//         if(!email || !password){
//             throw new Error(
//             "Username & Password is invalid"
//             );
//         }
        
//         const username = email;

//         const result =
//             await dynamoDB.send(
//             new GetCommand({
//                 TableName:
//                 "gs_solar_users",

//                 Key: {
//                 username
//                 }
//             })
//             );

//         if (!result.Item) {
//             throw new Error(
//             "User not found"
//             );
//         }

//         const user =
//             result.Item;

//         //   const valid =
//         //     await bcrypt.compare(
//         //       password,
//         //       user.password
//         //     );

//         // if (!valid) {
//         //     throw new Error(
//         //     "Invalid Password"
//         //     );
//         // }

//         if(user.password !== password){
//             throw new Error(
//             "Invalid Password"
//             );
//         }

//         return user;

//     } catch (error) {
//         return error;
//     }
  
// };

const bcrypt = require("bcryptjs");

const { GetCommand } = require("@aws-sdk/lib-dynamodb");

const dynamoDB = require("../aws/dynamodb.js");

exports.login = async (email, password) => {
  try {
    if (!email || !password) {
      throw new Error("Username & Password is invalid");
    }

    const username = email;

    const result = await dynamoDB.send(
      new GetCommand({
        TableName: "gs_solar_users",
        Key: {
          username
        }
      })
    );

    if (!result.Item) {
      throw new Error("User not found");
    }

    const user = result.Item;

    // const valid = await bcrypt.compare(password, user.password);
    // if (!valid) {
    //   throw new Error("Invalid Password");
    // }

    if (user.password !== password) {
      throw new Error("Invalid Password");
    }

    return user;
  } catch (error) {
    throw error;
  }
};