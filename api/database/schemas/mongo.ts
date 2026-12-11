// packages
import { randomUUID } from 'node:crypto';
import { Schema, model } from 'mongoose';

// contracts
import { RESERVATION_STATUS, RESERVATION_STATUSES } from '../../contracts/domain/reservations.ts';

export const reservationsSchema = new Schema({
  _id: { default: () => randomUUID(), type: Schema.Types.UUID },
  eventId: { required: true, type: String },
  expiresAt: { required: true, type: Date },
  tierId: { required: true, type: String },
  customer: {
    email: { required: true, type: String },
    name: { required: true, type: String },
  },
  quantity: {
    min: 1,
    required: true,
    type: Number,
  },
  status: {
    default: RESERVATION_STATUS.HELD,
    enum: RESERVATION_STATUSES,
    type: String,
  },
},{
  timestamps: true,
});

export const ReservationModel = model('Reservation', reservationsSchema);
