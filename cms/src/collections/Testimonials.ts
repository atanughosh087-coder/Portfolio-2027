import type { CollectionConfig } from 'payload'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'company', 'order'] },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'role', type: 'text' },
      { name: 'company', type: 'text' },
    ] },
    { name: 'quote', type: 'textarea', required: true },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 1 },
  ],
}
