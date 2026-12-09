import { Request, Response, NextFunction } from 'express';
import { AddressModel } from '../models/Address.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';

export class AddressController {
  public static async getAddresses(req: Request, res: Response, next: NextFunction) {
    try {
      const addresses = await AddressModel.find({
        userId: new mongoose.Types.ObjectId(req.user!.id),
      }).sort({ isDefault: -1, createdAt: -1 });

      return sendSuccess(res, addresses);
    } catch (error) {
      next(error);
    }
  }

  public static async createAddress(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.body.isDefault) {
        // Clear prior defaults for this user
        await AddressModel.updateMany(
          { userId: new mongoose.Types.ObjectId(req.user!.id) },
          { isDefault: false }
        );
      }

      const address = await AddressModel.create({
        ...req.body,
        userId: new mongoose.Types.ObjectId(req.user!.id),
      });

      return sendSuccess(res, address, 201, undefined, 'Address saved.');
    } catch (error) {
      next(error);
    }
  }

  public static async updateAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const address = await AddressModel.findOne({
        _id: new mongoose.Types.ObjectId(req.params.id),
        userId: new mongoose.Types.ObjectId(req.user!.id),
      });

      if (!address) {
        return sendError(res, 'Address not found or unauthorized.', 404, ERROR_CODES.NOT_FOUND);
      }

      if (req.body.isDefault) {
        await AddressModel.updateMany(
          { userId: new mongoose.Types.ObjectId(req.user!.id) },
          { isDefault: false }
        );
      }

      Object.assign(address, req.body);
      await address.save();

      return sendSuccess(res, address, 200, undefined, 'Address updated.');
    } catch (error) {
      next(error);
    }
  }

  public static async deleteAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const deleted = await AddressModel.findOneAndDelete({
        _id: new mongoose.Types.ObjectId(req.params.id),
        userId: new mongoose.Types.ObjectId(req.user!.id),
      });

      if (!deleted) {
        return sendError(res, 'Address not found or unauthorized.', 404, ERROR_CODES.NOT_FOUND);
      }

      return sendSuccess(res, { deleted: true }, 200, undefined, 'Address deleted.');
    } catch (error) {
      next(error);
    }
  }
}
