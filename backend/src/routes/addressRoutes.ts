import { Router } from 'express';
import { AddressController } from '../controllers/addressController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createAddressSchema, updateAddressSchema } from '../schemas/addressSchema.js';

export const addressRouter = Router();

addressRouter.use(authenticate);
addressRouter.get('/', AddressController.getAddresses);
addressRouter.post('/', validate(createAddressSchema), AddressController.createAddress);
addressRouter.put('/:id', validate(updateAddressSchema), AddressController.updateAddress);
addressRouter.delete('/:id', AddressController.deleteAddress);
