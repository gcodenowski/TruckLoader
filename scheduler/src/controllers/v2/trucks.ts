/*
    * Trucks controller, responsible for manipulating trucks in the db
*/

import type { Request } from "express";
import { type ModelStatic, type Model } from "sequelize";
import db from "../../database/models/index.js";

const TruckModel = db.Truck as ModelStatic<Model<any, any>>;

const VALID_TYPES = ["small", "medium", "large"] as const;

function isTruckType(value: unknown): value is (typeof VALID_TYPES)[number] {
    return typeof value === "string" && (VALID_TYPES as readonly string[]).includes(value);
}

interface ControllerResponse {
    statusCode: number;
    message: string;
    result: unknown;
}

export default class Trucks {

    // GET /api/v2/trucks/list
    async list(_req: Request): Promise<ControllerResponse> {
        try {
            const trucks = await TruckModel.findAll();
            return {
                statusCode: 200,
                message: "Trucks retrieved successfully",
                result: { trucks },
            };
        } catch (err: any) {
            return {
                statusCode: 500,
                message: err.message ?? "Failed to retrieve trucks",
                result: null,
            };
        }
    }

    // POST /api/v2/trucks/add
    async add(req: Request): Promise<ControllerResponse> {
        const { name, type } = req.body ?? {};
        if (!name || typeof name !== "string" || !isTruckType(type)) {
            return {
                statusCode: 400,
                message: "Invalid request: 'name' (string) and 'type' ('small' | 'medium' | 'large') required",
                result: null,
            };
        }

        try {
            const truck = await TruckModel.create({ name, type });
            return {
                statusCode: 201,
                message: "Truck added successfully",
                result: { truck },
            };
        } catch (err: any) {
            return {
                statusCode: 500,
                message: err.message ?? "Failed to add truck",
                result: null,
            };
        }
    }

    // PUT /api/v2/trucks/update/:id
    async update(req: Request): Promise<ControllerResponse> {
        const id = Number(req.params.id);
        if (!Number.isFinite(id)) {
            return {
                statusCode: 400,
                message: "Invalid id",
                result: null,
            };
        }

        const { name, type } = req.body ?? {};
        if (name !== undefined && typeof name !== "string") {
            return {
                statusCode: 400,
                message: "name must be a string",
                result: null,
            };
        }
        if (type !== undefined && !isTruckType(type)) {
            return {
                statusCode: 400,
                message: "type must be one of small, medium, large",
                result: null,
            };
        }

        try {
            const truck = await TruckModel.findByPk(id);
            if (!truck) {
                return {
                    statusCode: 404,
                    message: `Truck with id ${id} not found`,
                    result: null,
                };
            }

            const updates: Record<string, unknown> = {};
            if (name !== undefined) updates.name = name;
            if (type !== undefined) updates.type = type;
            await truck.update(updates);

            return {
                statusCode: 200,
                message: "Truck updated successfully",
                result: { truck },
            };
        } catch (err: any) {
            return {
                statusCode: 500,
                message: err.message ?? "Failed to update truck",
                result: null,
            };
        }
    }

    // DELETE /api/v2/trucks/remove/:id
    async remove(req: Request): Promise<ControllerResponse> {
        const id = Number(req.params.id);
        if (!Number.isFinite(id)) {
            return {
                statusCode: 400,
                message: "Invalid id",
                result: null,
            };
        }

        try {
            const truck = await TruckModel.findByPk(id);
            if (!truck) {
                return {
                    statusCode: 404,
                    message: `Truck with id ${id} not found`,
                    result: null,
                };
            }

            await truck.destroy();

            return {
                statusCode: 200,
                message: "Truck removed successfully",
                result: { truck },
            };
        } catch (err: any) {
            return {
                statusCode: 500,
                message: err.message ?? "Failed to remove truck",
                result: null,
            };
        }
    }
}
