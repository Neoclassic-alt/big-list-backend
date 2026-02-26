import { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { memoryState } from "../state/memory";

export class ItemService {
  async getItems(page: number, limit: number, search: string) {
    const skip = (page - 1) * limit;
    let conditions: Prisma.Sql[] = [];

    if (search) {
      const searchId = parseInt(search);
      if (!isNaN(searchId)) {
        conditions.push(Prisma.sql`id = ${searchId}`);
      } else {
        // If not a number, it will never match an Int id
        conditions.push(Prisma.sql`1 = 0`);
      }
    }

    if (memoryState.selectedSet.size > 0) {
      const selectedIds = Array.from(memoryState.selectedSet);
      conditions.push(Prisma.sql`id NOT IN (${Prisma.join(selectedIds)})`);
    }

    let whereClause = Prisma.empty;
    if (conditions.length > 0) {
      whereClause = Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`;
    }

    const query = Prisma.sql`
      SELECT id FROM "Item"
      ${whereClause}
      ORDER BY id ASC
      LIMIT ${limit} OFFSET ${skip}
    `;

    return prisma.$queryRaw(query);
  }

  async getSelectedItems(page: number, limit: number, search: string) {
    let results = memoryState.selectedSequence;
    if (search) {
      const searchId = parseInt(search);
      results = results.filter((id) => id === searchId);
    }

    const start = (page - 1) * limit;
    return results.slice(start, start + limit).map((id) => ({ id }));
  }

  async batchAddItems(items: any[]) {
    // Ensure we handle both numbers and strings that are valid numbers
    // Была проблема, что вместо числа могла передаться строка (видимо, из-за особенностей v-model)
    const validItems = items
      .map((id) => (typeof id === "string" ? parseInt(id, 10) : id))
      .filter((id) => typeof id === "number" && !isNaN(id));

    if (validItems.length === 0) return 0;

    let addedCount = 0;
    // Use for...of to avoid any potential issues with parallel DB connections if needed,
    // but ensured we await everything correctly.
    for (const id of validItems) {
      try {
        const existing = await prisma.item.findUnique({ where: { id } });
        if (!existing) {
          await prisma.item.create({ data: { id } });
          addedCount++;
        }
      } catch (e: any) {
        console.error(`Error adding item ${id}:`, e.message);
      }
    }
    return addedCount;
  }

  async batchUpdateSelected({
    adds,
    removes,
    moves,
    selected,
  }: {
    adds?: any[];
    removes?: any[];
    moves?: any[];
    selected?: any[];
  }) {
    if (Array.isArray(selected)) {
      memoryState.selectedSequence = Array.from(selected);
      memoryState.selectedSet = new Set(selected);
      return;
    }

    if (Array.isArray(removes)) {
      for (const id of removes) {
        if (memoryState.selectedSet.has(id)) {
          memoryState.selectedSet.delete(id);
          const idx = memoryState.selectedSequence.indexOf(id);
          if (idx > -1) memoryState.selectedSequence.splice(idx, 1);
        }
      }
    }

    if (Array.isArray(adds)) {
      for (const id of adds) {
        if (typeof id === "number" && !memoryState.selectedSet.has(id)) {
          memoryState.selectedSet.add(id);
          memoryState.selectedSequence.push(id);
        }
      }
    }

    if (Array.isArray(moves)) {
      for (const move of moves) {
        const { id, afterId } = move;
        if (!memoryState.selectedSet.has(id)) continue;

        const currentIdx = memoryState.selectedSequence.indexOf(id);
        if (currentIdx > -1) {
          memoryState.selectedSequence.splice(currentIdx, 1);
        }

        if (afterId === null) {
          memoryState.selectedSequence.unshift(id);
        } else {
          const targetIdx = memoryState.selectedSequence.indexOf(afterId);
          if (targetIdx > -1) {
            memoryState.selectedSequence.splice(targetIdx + 1, 0, id);
          } else {
            memoryState.selectedSequence.push(id);
          }
        }
      }
    }
  }
}
