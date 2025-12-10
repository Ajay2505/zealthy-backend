const Mongoose = require("mongoose");
const { ROLES } = require("../helpers/constants");
const bcrypt = require("bcrypt");

const userSchema = new Mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    age: { type: Number, min: 0 },

    role: { type: String, enum: ROLES, default: "patient" },

    tokens: [String],
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 8);
  }

  next();
});

userSchema.methods.toJSON = function () {
  const userObject = this.toObject();

  delete userObject.password;
  delete userObject.tokens;
  delete userObject.__v;

  return userObject;
};

module.exports = Mongoose.models.User || Mongoose.model("User", userSchema);
