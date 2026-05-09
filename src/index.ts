import { receiver } from './slack'

export const handler = receiver.toHandler()
