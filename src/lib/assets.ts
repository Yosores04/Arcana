import type { Edition } from '../types/tarot'

export const localAsset = (path: string) => import.meta.env.BASE_URL + path
export const backPath = localAsset('cards/backs/arcana-back.svg')
export const illustrationPath = (filename: string, edition: Edition, size: 'thumbnails' | 'standard' | 'detailed') =>
  localAsset('cards/' + edition + '/' + size + '/' + filename)
