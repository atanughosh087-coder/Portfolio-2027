import type { CollectionConfig } from 'payload'

/**
 * One "book" on the portfolio shelf.
 * Field names mirror window.PROJECTS in /assets/js/data.js so the site can
 * swap the static fallback for CMS data without any mapping.
 */
export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', 'industry', 'year', 'updatedAt'],
    description: 'Each project is one book on the shelf. Lower "order" sits closer to the front.',
  },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true,
      admin: { description: 'URL-safe id, e.g. "flipkart".' } },
    { type: 'row', fields: [
      { name: 'order', type: 'number', required: true, defaultValue: 1,
        admin: { description: '1 = front of the shelf (newest).' } },
      { name: 'year', type: 'text', admin: { description: 'e.g. "2025" or "Now".' } },
      { name: 'industry', type: 'text', required: true, admin: { description: 'Shown as the highlighted pill.' } },
    ] },
    { name: 'tags', type: 'array', labels: { singular: 'Tag', plural: 'Tags' },
      admin: { description: 'What the work was about, shown as pills.' },
      fields: [{ name: 'tag', type: 'text', required: true }] },
    { name: 'summary', type: 'textarea', admin: { description: 'One or two lines on the inside page of the book.' } },
    { name: 'content', type: 'richText', admin: { description: 'Full case study (used by future project pages).' } },
    { name: 'coverImage', type: 'upload', relationTo: 'media',
      admin: { description: 'Optional. When set, replaces the generated book cover art.' } },
    { name: 'box', type: 'group', label: 'Book design', fields: [
      { type: 'row', fields: [
        { name: 'bg', type: 'text', defaultValue: '#3f7a55', admin: { description: 'Cover colour (hex).' } },
        { name: 'fg', type: 'text', defaultValue: '#f6efdc', admin: { description: 'Print colour (hex).' } },
        { name: 'accent', type: 'text', defaultValue: '#3f7a55', admin: { description: 'UI accent for this project.' } },
      ] },
      { name: 'motif', type: 'select', defaultValue: 'sun', options: ['sun', 'rings', 'stripes', 'grid', 'arch', 'waves'] },
    ] },
  ],
}
