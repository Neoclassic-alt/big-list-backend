import { Router } from "express";
import { ItemController } from "../controllers/item.controller";

const router = Router();
const itemController = new ItemController();

// We must bind the methods since they are passed as callbacks
router.get("/items", itemController.getItems.bind(itemController));
router.get("/selected", itemController.getSelected.bind(itemController));
router.post("/items/batch", itemController.batchAdd.bind(itemController));
router.post(
  "/selected/batch",
  itemController.batchUpdateSelected.bind(itemController),
);

export default router;
