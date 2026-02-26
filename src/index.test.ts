import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "./index";
import { memoryState } from "./state/memory";

vi.mock("./db/prisma", () => {
  const mPrismaClient = {
    $queryRaw: vi.fn(),
    item: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
    },
  };
  return {
    prisma: mPrismaClient,
  };
});
import { prisma } from "./db/prisma";

vi.mock("@prisma/client", () => {
  return {
    PrismaClient: vi.fn(),
    Prisma: {
      sql: (strings: any, ...values: any) => ({ strings, values }),
      join: (values: any, separator?: string) => ({ values, separator }),
      empty: { strings: [], values: [] },
    },
  };
});

describe("API Endpoints", () => {
  beforeEach(() => {
    memoryState.selectedSet.clear();
    memoryState.selectedSequence = [];
    vi.clearAllMocks();
  });

  describe("1. GET /api/items pagination & filtering", () => {
    it("should return a list of items with default pagination", async () => {
      const mockItems = Array.from({ length: 20 }, (_, i) => ({ id: i + 1 }));
      // @ts-ignore
      (prisma.$queryRaw as any).mockResolvedValueOnce(mockItems);

      const res = await request(app).get("/api/items");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(20);
      expect(res.body[0]).toEqual({ id: 1 });
    });

    it("should process custom pagination limits", async () => {
      const mockItems = Array.from({ length: 5 }, (_, i) => ({ id: i + 1 }));
      // @ts-ignore
      (prisma.$queryRaw as any).mockResolvedValueOnce(mockItems);

      const res = await request(app).get("/api/items?limit=5&page=1");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(5);
    });
  });

  describe("2. GET /api/selected", () => {
    it("should return empty if nothing selected", async () => {
      const res = await request(app).get("/api/selected");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(0);
    });

    it("should return selected items with pagination", async () => {
      memoryState.selectedSequence = [10, 20, 30, 40, 50];
      const res = await request(app).get("/api/selected?limit=2&page=2");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ id: 30 }, { id: 40 }]);
    });
  });

  describe("3. POST /api/items/batch", () => {
    it("should batch create items ignoring existing", async () => {
      (prisma.item.findUnique as any)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 2 });
      (prisma.item.create as any).mockResolvedValueOnce({ id: 1 });

      const res = await request(app)
        .post("/api/items/batch")
        .send({ items: [1, 2] });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ok: true, count: 1 });
    });
  });

  describe("4. POST /api/selected/batch", () => {
    it("should update selected items state", async () => {
      const res = await request(app)
        .post("/api/selected/batch")
        .send({
          selected: [5, 10, 15],
        });

      expect(res.status).toBe(200);
      expect(memoryState.selectedSequence).toEqual([5, 10, 15]);
      expect(memoryState.selectedSet.has(10)).toBe(true);
    });
  });
});
