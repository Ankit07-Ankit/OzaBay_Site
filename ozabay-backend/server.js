import app from "./src/app.js";
import Order from "./src/models/order.model.js";
import connectDB from "./src/config/database.js";
import { pathToFileURL } from "node:url";

export default app;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const PORT = process.env.PORT || 3000;

  try {
    await connectDB();
    await Order.init(); // Checkout retries rely on the unique attempt index.
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exitCode = 1;
  }
}
