import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import clientRoutes from "./routes/client.js";
import generalRoutes from "./routes/general.js";
import managementRoutes from "./routes/management.js";
import salesRoutes from "./routes/sales.js";

// data imports
import User from "./models/User.js";
import Product from "./models/Product.js";
import ProductStat from "./models/ProductStat.js";
import Transaction from "./models/Transaction.js";
import OverallStat from "./models/OverallStat.js";
import AffiliateStat from "./models/AffiliateStat.js";
import {
  dataUser,
  dataProduct,
  dataProductStat,
  dataTransaction,
  dataOverallStat,
  dataAffiliateStat,
} from "./data/index.js";

/* CONFIGURATION */
dotenv.config();
const app = express();
app.use(express.json());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cors());

/* ROUTES */
app.use("/client", clientRoutes);
app.use("/general", generalRoutes);
app.use("/management", managementRoutes);
app.use("/sales", salesRoutes);

/* MONGOOSE SETUP */
const PORT = process.env.PORT || 9000;
mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    app.listen(PORT, () => console.log(`Server Port: ${PORT}`));

    // Check and insert data only if the collection is empty
    const userCount = await User.countDocuments();
    const productCount = await Product.countDocuments();
    const transactionCount = await Transaction.countDocuments();

    if (userCount === 0) {
      await User.insertMany(dataUser);
      console.log("Users Imported ✅");
    }
    if (productCount === 0) {
      await Product.insertMany(dataProduct);
      console.log("Products Imported ✅");
      await ProductStat.insertMany(dataProductStat);
      console.log("Product Stats Imported ✅");
    }
    if (transactionCount === 0) {
      await Transaction.insertMany(dataTransaction);
      console.log("Transactions Imported ✅");
    }

    const overallStatCount = await OverallStat.countDocuments();
    if (overallStatCount === 0) {
      await OverallStat.insertMany(dataOverallStat);
      console.log("Overall Stats Imported ✅");
    }

    const affiliateStatCount = await AffiliateStat.countDocuments();
    if (affiliateStatCount === 0) {
      await AffiliateStat.insertMany(dataAffiliateStat);
      console.log("Affiliate Stats Imported ✅");
    }
  })
  .catch((error) => console.log(`${error} did not connect ❌`));
