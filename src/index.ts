import express from "express";
import cors from "cors";
import itemRoutes from "./routes/item.routes";
import { memoryState } from "./state/memory";
import swaggerUi from "swagger-ui-express";
import specs from "./swagger";

const app = express();

app.use(cors());
app.use(express.json());

// Exporting memoryState for backward compatibility
export { memoryState };

app.use("/api", itemRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

export default app;

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
