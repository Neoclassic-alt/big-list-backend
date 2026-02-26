import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Big List API",
      version: "1.0.0",
      description:
        "API for managing large lists of items with selection and pagination",
    },
    servers: [
      {
        url: "http://localhost:3000/api",
        description: "Local development server",
      },
      {
        url: "/api",
        description: "Relative path",
      },
    ],
    components: {
      schemas: {
        Item: {
          type: "object",
          properties: {
            id: {
              type: "integer",
              example: 123,
            },
          },
        },
      },
    },
    paths: {
      "/items": {
        get: {
          summary: "Get unselected items",
          description:
            "Retrieve a paginated list of items that have not been selected.",
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
              description: "Page number",
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 20 },
              description: "Number of items per page",
            },
            {
              name: "q",
              in: "query",
              schema: { type: "string" },
              description: "Search filter by ID",
            },
          ],
          responses: {
            "200": {
              description: "Successful response",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: { $ref: "#/components/schemas/Item" },
                  },
                },
              },
            },
          },
        },
      },
      "/selected": {
        get: {
          summary: "Get selected items",
          description:
            "Retrieve a paginated list of items that have been selected.",
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 20 },
            },
            {
              name: "q",
              in: "query",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Successful response",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: { $ref: "#/components/schemas/Item" },
                  },
                },
              },
            },
          },
        },
      },
      "/items/batch": {
        post: {
          summary: "Batch add items",
          description: "Add multiple new items to the database.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    items: {
                      type: "array",
                      items: { type: "integer" },
                      example: [1000001, 1000002],
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Successful response",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ok: { type: "boolean" },
                      count: { type: "integer" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/selected/batch": {
        post: {
          summary: "Batch update selected state",
          description:
            "Update the state of selected items (add, remove, move).",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    selected: {
                      type: "array",
                      items: { type: "integer" },
                      description:
                        "Complete replacement of the selected items list",
                    },
                    adds: {
                      type: "array",
                      items: { type: "integer" },
                      description: "List of item IDs to add to selection",
                    },
                    removes: {
                      type: "array",
                      items: { type: "integer" },
                      description: "List of item IDs to remove from selection",
                    },
                    moves: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "integer" },
                          afterId: { type: "integer", nullable: true },
                        },
                      },
                      description: "List of items to move within the selection",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Successful response",
            },
          },
        },
      },
    },
  },
  apis: [],
};

const specs = swaggerJsdoc(options);
export default specs;
