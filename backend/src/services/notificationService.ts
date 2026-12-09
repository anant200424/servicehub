import { NotificationModel, INotification } from '../models/Notification.js';
import mongoose from 'mongoose';

export class NotificationService {
  public static async send(
    userId: string,
    title: string,
    message: string,
    type = 'BOOKING_UPDATE',
    dataPayload?: any
  ): Promise<INotification> {
    return NotificationModel.create({
      userId: new mongoose.Types.ObjectId(userId),
      title,
      message,
      type,
      dataPayload,
      isRead: false,
    });
  }

  public static async getUserNotifications(userId: string, limit = 20) {
    const notifications = await NotificationModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ createdAt: -1 })
      .limit(limit);

    const unreadCount = await NotificationModel.countDocuments({
      userId: new mongoose.Types.ObjectId(userId),
      isRead: false,
    });

    return { notifications, unreadCount };
  }

  public static async markAsRead(notificationId: string, userId: string) {
    return NotificationModel.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(notificationId),
        userId: new mongoose.Types.ObjectId(userId),
      },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
  }

  public static async markAllAsRead(userId: string) {
    return NotificationModel.updateMany(
      {
        userId: new mongoose.Types.ObjectId(userId),
        isRead: false,
      },
      { isRead: true, readAt: new Date() }
    );
  }
}
