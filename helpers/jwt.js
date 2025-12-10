const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const that = {};

that.generateToken = (tokenInfo, options) => {
    return new Promise(async (resolve, reject) => {
        try {
            const token = jwt.sign(tokenInfo, process.env.JWT, options || {});

            resolve(token);
        } catch (error) {
            reject({
                err: error.message || "Something went wrong. Please try again!",
            });
        }
    });
};

that.verifyToken = async (req, res, next) => {
    const token = req.header("Authorization")?.split(" ")?.[1] || null;
    try {
        if (!token) {
            throw new Error();
        }
        const decoded = jwt.verify(token, process.env.JWT);

        const user = await User.findOne({
            _id: decoded._id,
            tokens: token,
        });

        if (!user) {
            throw new Error();
        }

        req.token = token;
        req.user = user;

        next();
    } catch (err) {
        return res.status(401).send({ message: "Unauthorized Access!" });
    }
};

module.exports = that;

// if (err.name === "TokenExpiredError") {
//     const removeToken = req.header("Authorization");
//     const player = await Player.findOne({ "tokens.token": removeToken });

//     if (!player) {
//         return;
//     }
//     player.tokens = player.tokens.filter((token) => {
//         return token.token !== removeToken;
//     });

//     await player.save();
// }
