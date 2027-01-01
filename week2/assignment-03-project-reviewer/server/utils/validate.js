import mongoose from "mongoose";
import { HttpError } from "./errors.js";

export function requireText(value, field, maxLength) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} is required`);
  }
  if (value.trim().length > maxLength) {
    throw new HttpError(400, `${field} cannot exceed ${maxLength} characters`);
  }
  return value.trim();
}

export async function findByIdOrFail(Model, id, label) {
  if (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id)) {
    throw new HttpError(400, `A valid ${label} ID is required`);
  }
  const document = await Model.findById(id);
  if (!document) {
    throw new HttpError(404, `${label[0].toUpperCase()}${label.slice(1)} not found`);
  }
  return document;
}
