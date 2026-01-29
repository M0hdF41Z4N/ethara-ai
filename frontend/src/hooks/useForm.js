import { useReducer, useCallback } from 'react';

const initialState = {
    values: {},
    errors: {},
    isSubmitting: false,
    apiError: null,
};

function formReducer(state, action) {
    switch (action.type) {
        case 'SET_VALUE':
            return {
                ...state,
                values: { ...state.values, [action.field]: action.value },
                errors: { ...state.errors, [action.field]: null },
                apiError: null,
            };
        case 'SET_SUBMITTING':
            return { ...state, isSubmitting: action.value, apiError: null };
        case 'SET_ERRORS':
            return { ...state, errors: action.errors, apiError: action.message, isSubmitting: false };
        case 'RESET_FORM':
            return { ...initialState, values: action.initialValues || {} };
        default:
            return state;
    }
}

export function useForm(initialValues = {}, onSubmit) {
    const [state, dispatch] = useReducer(formReducer, { ...initialState, values: initialValues });

    const handleChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        const finalValue = type === 'checkbox' ? checked : value;
        dispatch({ type: 'SET_VALUE', field: name, value: finalValue });
    }, []);

    const setFieldValue = useCallback((name, value) => {
        dispatch({ type: 'SET_VALUE', field: name, value });
    }, []);

    const resetForm = useCallback((values) => {
        dispatch({ type: 'RESET_FORM', initialValues: values || initialValues });
    }, [initialValues]);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        dispatch({ type: 'SET_SUBMITTING', value: true });

        try {
            await onSubmit(state.values);
            dispatch({ type: 'SET_SUBMITTING', value: false });
        } catch (err) {
            const mappedErrors = {};
            if (err.errors) {
                err.errors.forEach(error => {
                    mappedErrors[error.field] = error.message;
                });
            }
            dispatch({
                type: 'SET_ERRORS',
                errors: mappedErrors,
                message: err.message || 'Validation failed'
            });
        }
    };

    return {
        ...state,
        handleChange,
        setFieldValue,
        handleSubmit,
        resetForm,
    };
}
