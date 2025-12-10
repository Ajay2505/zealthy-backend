require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { dbConnect } = require("./db/database");
const authRouter = require("./routers/auth.router");
const userRouter = require("./routers/user.router");
const adminRouter = require("./routers/admin.router");
const patientRouter = require("./routers/patient.router");
const appointmentsRouter = require("./routers/appointments.router");
const prescriptionsRouter = require("./routers/prescriptions.router");

const app = express();

app.use(express.json());

const corsOptions = {
  origin: "*",
  methods: ["GET", "PUT", "POST", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Zealthy backend running" });
});

// routers
app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/admin', adminRouter);
app.use('/patient', patientRouter);
app.use('/appointments', appointmentsRouter);
app.use('/prescriptions', prescriptionsRouter);

const PORT = process.env.PORT || 8000;

async function start() {
  try {
    await dbConnect();
    console.log("Connected to MongoDB", process.env.MONGO_USERNAME);

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start app", err);
    process.exit(1);
  }
}

start();
