import express from "express";
import provisionRoutes from "./provision/http/routes";
import { errorMiddleware } from "./provision/http/error.middleware";

export const app = express();

app.use(express.json());
app.use("/api", provisionRoutes);
app.use(errorMiddleware);

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT ?? 3001;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
