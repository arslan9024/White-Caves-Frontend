import { store } from '../store/store';
import { addNotification, type AppNotification } from '../store/slices/notificationSlice';

/**
 * Dispatches a non-blocking toast notification to the Redux ToastContainer.
 */
export function notifyToast(
  message: string,
  title = 'White Caves CRM',
  type: AppNotification['type'] = 'info'
): void {
  store.dispatch(addNotification({ title, message, type }));
}
