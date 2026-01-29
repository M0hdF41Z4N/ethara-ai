import React, { memo } from 'react';

const FormField = memo(({
    label,
    name,
    type = 'text',
    value,
    onChange,
    error,
    placeholder,
    required = false,
    options = [],
    ...props
}) => {
    const isInvalid = !!error;
    return (
        <div className={`form-group ${isInvalid ? 'has-error' : ''}`}>
            {label && <label htmlFor={name}>{label} {required && '*'}</label>}
            {type === 'select' ? (
                <select id={name} name={name} value={value || ''} onChange={onChange} required={required} className={isInvalid ? 'input-error' : ''} {...props}>
                    <option value="">-- Select {label} --</option>
                    {options.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
            ) : (
                <input id={name} name={name} type={type} value={value || ''} onChange={onChange} placeholder={placeholder} required={required} className={isInvalid ? 'input-error' : ''} {...props} />
            )}
            {error && <span className="field-error">{error}</span>}
        </div>
    );
});

FormField.displayName = 'FormField';

export default FormField;
