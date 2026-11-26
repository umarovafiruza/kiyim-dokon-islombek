/**
 * Button Component
 * @param {Object} props
 * @param {string} [props.text=''] - Tugma matni
 * @param {'primary' | 'secondary' | 'outline' | 'ghost' | 'quick-add'} [props.variant='primary']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {string} [props.icon=''] - SVG ikonka HTML
 * @param {'left' | 'right'} [props.iconPosition='left']
 * @param {boolean} [props.disabled=false]
 * @param {boolean} [props.fullWidth=false]
 * @param {string} [props.className='']
 * @param {string} [props.type='button']
 * @param {string} [props.id='']
 * @param {Object} [props.attributes={}]
 * @returns {string} HTML string
 */
export function createButton({
  text = '',
  variant = 'primary',
  size = 'md',
  icon = '',
  iconPosition = 'left',
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  id = '',
  attributes = {}
}) {
  const sizeClass = size !== 'md' ? `btn-${size}` : '';
  const variantClass = variant === 'quick-add' ? 'btn-quick-add' : `btn-${variant}`;
  const fullWidthClass = fullWidth ? 'btn-full' : '';
  const idAttr = id ? `id="${id}"` : '';
  const disabledAttr = disabled ? 'disabled' : '';

  const extraAttrs = Object.entries(attributes)
    .map(([key, val]) => `${key}="${val}"`)
    .join(' ');

  const content = iconPosition === 'right'
    ? `${text} ${icon}`
    : `${icon} ${text}`;

  return `
    <button 
      type="${type}" 
      class="btn ${variantClass} ${sizeClass} ${fullWidthClass} ${className}"
      ${idAttr}
      ${disabledAttr}
      ${extraAttrs}
    >
      ${content.trim()}
    </button>
  `;
}
