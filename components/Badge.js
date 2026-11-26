import { Icons } from './Icons.js';

/**
 * Badge Component
 * @param {Object} props
 * @param {string} props.text - Badge matni
 * @param {'new' | 'sale' | 'rating' | 'outline' | 'stock'} [props.type='outline'] - Badge turi
 * @param {boolean} [props.isPill=false] - Dumaloq pilla shaklida
 * @param {string} [props.className=''] - Qo'shimcha sinflar
 * @returns {string} HTML string
 */
export function createBadge({ text, type = 'outline', isPill = false, className = '' }) {
  const pillClass = isPill ? 'badge-pill' : '';
  let typeClass = `badge-${type}`;
  let iconHtml = '';

  if (type === 'rating') {
    iconHtml = Icons.star(12);
  }

  return `
    <span class="badge ${typeClass} ${pillClass} ${className}">
      ${iconHtml}${text}
    </span>
  `;
}
