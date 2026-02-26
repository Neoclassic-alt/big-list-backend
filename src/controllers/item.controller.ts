import { Request, Response } from "express";
import { ItemService } from "../services/item.service";

const itemService = new ItemService();

export class ItemController {
  async getItems(req: Request, res: Response): Promise<any> {
    try {
      const page = parseInt((req.query.page as string) || "1", 10);
      const limit = parseInt((req.query.limit as string) || "20", 10);
      const search = ((req.query.q as string) || "").trim();

      if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1) {
        return res.status(400).json({ error: "Invalid pagination parameters" });
      }

      const items = await itemService.getItems(page, limit, search);
      return res.json(items);
    } catch (error) {
      console.error("Error fetching items paginated:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  async getSelected(req: Request, res: Response): Promise<any> {
    try {
      const page = parseInt((req.query.page as string) || "1", 10);
      const limit = parseInt((req.query.limit as string) || "20", 10);
      const search = (req.query.q as string) || "";

      if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1) {
        return res.status(400).json({ error: "Invalid pagination parameters" });
      }

      const paginated = await itemService.getSelectedItems(page, limit, search);
      return res.json(paginated);
    } catch (error) {
      console.error("Error fetching selected items paginated:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  async batchAdd(req: Request, res: Response): Promise<any> {
    try {
      const { items } = req.body;
      if (!Array.isArray(items)) {
        return res
          .status(400)
          .json({ ok: false, reason: "items must be an array of numbers" });
      }

      const count = await itemService.batchAddItems(items);
      return res.json({ ok: true, count });
    } catch (error: any) {
      console.error("Error batch creating items:", error);
      return res
        .status(500)
        .json({ ok: false, reason: error.message || "Internal server error" });
    }
  }

  async batchUpdateSelected(req: Request, res: Response): Promise<any> {
    try {
      await itemService.batchUpdateSelected(req.body);
      return res.json({ ok: true });
    } catch (error: any) {
      console.error("Error batch modifying selected state:", error);
      return res
        .status(500)
        .json({ ok: false, reason: error.message || "Internal server error" });
    }
  }
}
