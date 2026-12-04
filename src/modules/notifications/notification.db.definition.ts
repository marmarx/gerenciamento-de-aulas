/*
*** APP_NAME must match between runner.js and notification.db.definition.ts ***
*/

import { Dexie, type EntityTable } from 'dexie';

const APP_NAME = 'gestaoDeAulas'

interface Notification {
  uuid: string,   // table primary key
  id: number,
  title: string,
  body: string,
  largeBody: string,
  summaryTest: string,
  schedule: object,
  actionType: string,
  extra: object,
  smallIcon: string,
  triggered: boolean
}

const db = new Dexie(`${APP_NAME}-notifications`) as Dexie & {
  notifications: EntityTable<Notification, 'uuid'>;
};

db.version(1).stores({
  notifications: 'uuid, id'
});

export { db }