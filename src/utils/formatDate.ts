import { formatDistanceToNow, format } from 'date-fns';
import { ru } from 'date-fns/locale';

export const formatRelative = (date: Date | string) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ru });
};

export const formatFull = (date: Date | string) => {
  return format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: ru });
};