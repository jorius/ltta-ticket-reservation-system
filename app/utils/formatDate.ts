// packages
import moment from 'moment';

export const formatDateTime = (iso: string) => moment(iso).format('lll');

export const formatDate = (iso: string) => moment(iso).format('ll');
