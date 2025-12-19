import app from "./srs/app.js";
import { config } from "./srs/config/config.js";
import connectDB from "./srs/config/db.js";

const startserver = async () => {
  //connec database
  await connectDB();

  const port = config.port || 3000;

  app.listen(port, () => {
    console.log(`server started at port :${port}`);
  });
};

startserver();
